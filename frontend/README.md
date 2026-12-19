# React + Vite

## Demo admin access

Copy `.env.example` to `.env.local` and set `VITE_SUPER_ADMIN_EMAIL` and
`VITE_SUPER_ADMIN_PASSWORD` to bootstrap the single Super Admin. The Super Admin
can grant or revoke additional Admin accounts from **Admin Access** in the admin
sidebar. Public admin self-registration is disabled.

This frontend-only demo stores additional admin credentials in browser storage,
and Vite environment values are compiled into the client bundle. Do not use this
authentication flow for production; production admin access must be enforced and
stored by a server.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
