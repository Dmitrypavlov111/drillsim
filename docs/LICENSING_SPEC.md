# DrillSim PRO — Спецификация лицензирования для APK / EXE (TASK-69)

Документ описывает, как нативные сборки (Android APK через Capacitor и Windows EXE)
должны работать с триалом, активацией ключей и офлайн-проверкой лицензии.

Серверная часть: `https://drillsim.ru/api/`.

> **ВАЖНО про эндпоинты:**
> - `/api/trial.php` — используется **APK/EXE** (hwid-based, из TASK-8).
> - `/api/trial-server.php` — используется **браузерной версией** (email-based, из TASK-69). Не дублировать логику.
> - `/api/license-activate.php` — активация лицензионного ключа по HWID (TASK-69).

---

## 1. HWID (идентификатор устройства)

HWID — стабильный идентификатор «железа», привязанный к лицензии. Формат, принятый в DrillSim:
`DSP-XXXX-XXXX-XXXX` (допустимо оборачивать производный хеш device-id в этот формат).

### Android (Capacitor)

Используется плагин `@capacitor/device`:

```ts
import { Device } from '@capacitor/device';

async function getHwid(): Promise<string> {
  const info = await Device.getInfo();
  // deviceId — стабильный идентификатор на уровне приложения/устройства.
  // На Android 8+ это SSAID (persist between app reinstalls per-user),
  // сбрасывается только при factory reset.
  const raw = info.deviceId || info.uuid || '';
  return 'DSP-' + sha256Hex(raw + '|DRILLSIM-HWID-V1').slice(0, 12).toUpperCase()
      .replace(/^(.{4})(.{4})(.{4})$/, '$1-$2-$3');
}
```

Примечания:
- **Не** использовать IMEI/ANDROID_ID напрямую в открытом виде — нормализованный хеш безопаснее и стабильнее по формату.
- После uninstall/reinstall SSAID сохраняется (в пределах подписи приложения), поэтому HWID остаётся тем же.
- Резервный вариант: `Settings.Secure.ANDROID_ID` (Kotlin-пример ниже).

### Windows (EXE)

Приоритет источников (первый доступный):
1. **Серийный номер материнской платы** (WMI: `Win32_BaseBoard.SerialNumber` или `Win32_ComputerSystemProduct.UUID`).
2. **MAC-адрес** первого физического сетевого интерфейса (`Win32_NetworkAdapter`, `PhysicalAdapter = TRUE`).

HWID вычисляется как `DSP-` + первые 12 hex-символов SHA-256 от нормализованного серийника (группы по 4 символа через дефис).

---

## 2. Триал (7 дней)

Первый запуск APK/EXE:

```
POST https://drillsim.ru/api/trial.php
Content-Type: application/json

{ "action": "start", "email": "user@example.com", "hwid": "DSP-XXXX-XXXX-XXXX" }
```

(Существующий эндпоинт из TASK-8; маршрутизация также поддерживает `/api/trial/start`.)

Ответ:

```json
{ "ok": true, "trial_end": 1735718400, "days_left": 7, "expired": false, "token": "..." }
```

Клиент обязан:
1. Сохранить `trial_end` (unix time, сек) и `token` локально
   (SharedPreferences на Android, реестр/JSON-файл в `%APPDATA%` на Windows).
2. При **каждом** запуске выполнять проверку:

```
POST https://drillsim.ru/api/trial.php
{ "action": "check", "hwid": "DSP-XXXX-XXXX-XXXX", "token": "<сохранённый>" }
```

3. Если сервер недоступен — работать по локальному `trial_end`
   (см. раздел 5). Если сервер ответил `expired: true` — блокировать доступ независимо от локального кэша.

Защита от скручивания часов: хранить также `maxSeen` (максимальная виденная метка времени);
если текущее время > 15 минут меньше `maxSeen` — считать часы переведёнными и требовать ключ.

## 3. Активация ключа

```
POST https://drillsim.ru/api/license-activate.php
Content-Type: application/json

{ "action": "activate", "key": "DSK1-YYYYMMDD-XXXX-XXXX-XXXX", "hwid": "DSP-XXXX-XXXX-XXXX" }
```

Ответ при успехе:

```json
{ "ok": true, "token": "DS-TOKEN-<hwid>-<expires_at>-<hmac>", "exp_tag": "YYYYMMDD|LIFETIME" }
```

Клиент сохраняет `token` локально. Ключ проверяется на сервере по HMAC-подписи и привязке к HWID;
повторная активация того же ключа на другом устройстве отклоняется.

## 4. Локальная (офлайн) проверка токена

Формат токена:

```
DS-TOKEN-{hwid}-{expires_at}-{hmac}
```

- `hwid` — идентификатор устройства (без дефисов внутри токена либо с экранированием `-` → `_`; см. реализацию сервера);
- `expires_at` — unix timestamp окончания доступа (`2147483647` для LIFETIME);
- `hmac` — hex HMAC-SHA256 от строки `DS-TOKEN-{hwid}-{expires_at}`,
  вычисленный с **солью из `api/config.php`** (`LICENSE_TOKEN_SALT`).

Алгоритм проверки на клиенте (без интернета):
1. Разобрать токен на части.
2. Убедиться, что `hwid` в токене совпадает с текущим HWID устройства.
3. Пересчитать HMAC-SHA256(`DS-TOKEN-{hwid}-{expires_at}`, соль) и сравнить с полем `hmac`
   (постоянное время сравнения).
4. Проверить `now <= expires_at`.

**Соль зашивается в сборку APK/EXE** (build-time constant). Это допустимо, т.к. соля симметрична и
нужна именно для офлайн-валидации; усиление — обязательная онлайн-переактивация раз в 30 дней (см. 5).

## 5. Смена устройства / недоступность сервера

**Смена устройства (новый HWID):**
- Старый локальный токен не пройдёт проверку шага 2 (HWID не совпадёт) → доступ заблокирован.
- Пользователь запрашивает перенос: пишет на support@drillsim.ru со старым и новым HWID.
- Оператор выпускает новый ключ/токен (или делает reset trial-записи на сервере), пользователь вводит ключ заново.

**Сервер недоступен:**
- Клиент работает по локальному кэшу (`trial_end` / подписанный токен) — graceful degradation.
- Вести счётчик «дней без связи с сервером»; после 14 дней офлайн-работы требовать успешную онлайн-проверку
  перед следующим запуском полного функционала (soft-lock с экраном «Проверьте соединение»).
- Любое подтверждённое решение сервера (`expired: true`, `revoked`) имеет приоритет над локальным кэшем.

## 6. Примеры кода

### Kotlin (Android)

HWID + триал + офлайн-проверка токена:

```kotlin
// build.gradle: implementation("com.google.code.gson:gson:2.10.1")
object Licensing {
    private const val SALT = "…из config.php, зашить в APK…"
    private const val BASE = "https://drillsim.ru/api/"

    fun hwid(context: Context): String {
        val androidId = Settings.Secure.getString(context.contentResolver, Settings.Secure.ANDROID_ID)
        val hash = sha256(androidId + "|DRILLSIM-HWID-V1").take(12).uppercase()
        return "DSP-${hash.take(4)}-${hash.drop(4).take(4)}-${hash.takeLast(4)}"
    }

    suspend fun startTrial(email: String, hwid: String): JSONObject {
        val body = JSONObject().put("action", "start").put("email", email).put("hwid", hwid)
        return post(BASE + "trial.php", body)   // OkHttp POST, Content-Type: application/json
    }

    suspend fun checkTrial(hwid: String, token: String?): JSONObject {
        val body = JSONObject().put("action", "check").put("hwid", hwid)
        if (token != null) body.put("token", token)
        return post(BASE + "trial.php", body)
    }

    fun verifyTokenOffline(token: String, hwid: String): Boolean {
        // DS-TOKEN-{hwid}-{expires_at}-{hmac}
        val parts = token.removePrefix("DS-TOKEN-").split("-")
        if (parts.size < 2) return false
        val payload = "DS-TOKEN-" + token.removePrefix("DS-TOKEN-").dropLast(64) // без hmac
        val givenHmac = parts.last()
        val expected = hmacSha256(payload, SALT)
        return MessageDigest.isEqual(expected.toByteArray(), givenHmac.toByteArray())
            && token.contains(hwid.replace("-", "")) 
            && System.currentTimeMillis() / 1000L < parts[parts.size - 2].toLongOrNull()?.plus(0) ?: false
    }

    private fun hmacSha256(data: String, key: String): String {
        val mac = Mac.getInstance("HmacSHA256")
        mac.init(SecretKeySpec(key.toByteArray(), "HmacSHA256"))
        return mac.doFinal(data.toByteArray()).joinToString("") { "%02x".format(it) }
    }

    private fun sha256(s: String): String =
        MessageDigest.getInstance("SHA-256").digest(s.toByteArray())
            .joinToString("") { "%02x".format(it) }
}
```

### C# (Windows)

HWID (серийник материнской платы → резерв MAC) и проверка токена:

```csharp
using System.Management;
using System.Security.Cryptography;
using System.Text;

public static class Licensing
{
    private const string Salt = "…из config.php, зашить в EXE…";

    public static string GetHwid()
    {
        string serial = null;
        try
        {
            using var mos = new ManagementObjectSearcher(
                "SELECT SerialNumber FROM Win32_BaseBoard");
            foreach (var o in mos.Get())
                serial = o["SerialNumber"]?.ToString()?.Trim();
        } catch { }

        if (string.IsNullOrEmpty(serial) || serial == "To be filled by O.E.M.")
        {
            using var mos = new ManagementObjectSearcher(
                "SELECT MACAddress FROM Win32_NetworkAdapter WHERE PhysicalAdapter=TRUE");
            foreach (var o in mos.Get()) { serial = o["MACAddress"]?.ToString(); break; }
        }

        using var sha = SHA256.Create();
        var hash = Convert.ToHexString(sha.ComputeHash(
            Encoding.UTF8.GetBytes(serial + "|DRILLSIM-HWID-V1"))).Substring(0, 12);
        return $"DSP-{hash.Substring(0,4)}-{hash.Substring(4,4)}-{hash.Substring(8,4)}";
    }

    public static bool VerifyTokenOffline(string token, string hwid)
    {
        // DS-TOKEN-{hwid}-{expires_at}-{hmac}
        if (!token.StartsWith("DS-TOKEN-")) return false;
        var rest = token.Substring("DS-TOKEN-".Length);
        int idx = rest.LastIndexOf('-');
        if (idx < 0) return false;
        var payloadPart = rest.Substring(0, idx);       // {hwid}-{expires_at}
        var givenHmac   = rest.Substring(idx + 1);      // {hmac}

        using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(Salt));
        var expected = Convert.ToHexString(
            hmac.ComputeHash(Encoding.UTF8.GetBytes("DS-TOKEN-" + payloadPart))).ToLower();

        if (!CryptographicOperations.FixedTimeEquals(
                Encoding.UTF8.GetBytes(expected),
                Encoding.UTF8.GetBytes(givenHmac.ToLower()))) return false;

        var exp = long.Parse(payloadPart.Split('-').Last());
        return DateTimeOffset.UtcNow.ToUnixTimeSeconds() <= exp;
    }
}
```

HTTP-вызовы на C#: `HttpClient.PostAsync("https://drillsim.ru/api/trial.php",
new StringContent(json, Encoding.UTF8, "application/json"))`.

## 7. Чек-лист интеграции APK/EXE

- [ ] HWID собирается по разделу 1 и не меняется между перезапусками.
- [ ] Первый запуск → `trial.php {action:'start', email, hwid}`; `trial_end` сохранён локально.
- [ ] Каждый запуск → `trial.php {action:'check', ...}`; ответ сервера важнее локального кэша.
- [ ] Активация → `license-activate.php {action:'activate', key, hwid}`; токен сохранён.
- [ ] Офлайн-проверка токена по HMAC-SHA256 с зашитой солью.
- [ ] Защита от перевода часов назад (`maxSeen`).
- [ ] Сценарии отказа: сервер недоступен (локальный кэш ≤ 14 дней), смена устройства (запрос переноса).
