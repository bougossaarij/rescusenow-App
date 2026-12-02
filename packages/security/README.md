# @rescusenow/security

Shared JWT verification, gRPC authentication interceptors, roles, permissions,
and security error mapping for RescueNow TypeScript services.

Build and test this package from its directory:

```powershell
npm install
npm test
npm run build
```

After building the package, a service under `services\<service>` can consume it
without changing the repository to npm workspaces:

```powershell
npm install @rescusenow/security@file:../../packages/security
```

Service policies use full gRPC method paths. Methods without a policy are
denied. Public methods must be explicitly marked as public.
