# RescueNow Citizen

Flutter application for citizen authentication, emergency reporting, request
history, and tracking.

## Android Emulator gRPC

The native gRPC clients use these defaults:

- Host: `10.0.2.2` (the Android Emulator alias for the host machine)
- AuthService: port `50054`
- EmergencyService: port `50051`

Override them at build/run time with:

```powershell
flutter run -d <emulator-id> `
  --dart-define=RESCUENOW_GRPC_HOST=10.0.2.2 `
  --dart-define=RESCUENOW_AUTH_GRPC_PORT=50054 `
  --dart-define=RESCUENOW_EMERGENCY_GRPC_PORT=50051
```

Login and registration call AuthService. Its access token is kept in memory
for the current app session and sent as a Bearer token to EmergencyService.
The app never contains or reads the server's JWT signing secret.

The local backend defaults to binding `127.0.0.1` and uses plaintext gRPC
with JWT authentication. If the Android Emulator cannot reach the host
services, start each service with a host reachable from the emulator:

```powershell
# In one terminal, from the repository root:
$env:AUTH_GRPC_HOST = "0.0.0.0"
npm --prefix services/auth run dev

# In a second terminal, from the repository root:
$env:EMERGENCY_GRPC_HOST = "0.0.0.0"
npm --prefix services/emergency run dev
```

Then run the app with `RESCUENOW_GRPC_HOST=10.0.2.2` as shown above. Binding
to `0.0.0.0` exposes plaintext gRPC on all host interfaces; use it only for
local emulator testing, keep the host firewall enabled, and do not use this
setting on an untrusted network. If access still fails, allow inbound TCP
ports `50054` and `50051` only on the appropriate private/virtual network.
