# Fileuploader Client

Angular 22.3 and TypeScript browser client for the [Fileuploader Server](https://github.com/LoginMatthew/FileuploaderServer). It supports sign-in, public and private file sharing, one or multiple uploads, previews, downloads and account management.

## Companion project

[Fileuploader Server](https://github.com/LoginMatthew/FileuploaderServer) is the ASP.NET Core 8 Web API that handles sign-in and sessions, enforces roles and file ownership, and provides upload, download and preview endpoints. It stores account and file metadata in MySQL or MariaDB and keeps the file contents on disk.

[Server setup and database initialization](https://github.com/LoginMatthew/FileuploaderServer#start-on-windows)

## Start on Windows 10

Use **Node.js 26 LTS** and npm 11. Start the ASP.NET Core API on port 5003 by following the server README first. Open PowerShell in this repository and run:

```powershell
node --version
npm --version
cd FileUpLoaderClient
npm ci
npm start
```

Open [http://localhost:4200](http://localhost:4200). The Angular development proxy forwards `/api` to `http://localhost:5003`. Update `FileUpLoaderClient/proxy.conf.json` if the local API uses another port. In a deployed build, route `/api` to the server on the same HTTPS origin.

Use an administrator or User account to upload. Guests can browse and download public files. A private file is visible to the uploader and administrators. Uploads support **25 MiB per file, 100 MiB total and up to 10 files per request**.

## Verify

```powershell
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

The production files are under `FileUpLoaderClient/dist/file-up-loader-client/browser`. The headless tests require a local Chrome installation. See the [Angular version compatibility table](https://angular.dev/reference/versions).

## Upgrade and fixes

- Upgraded from Angular 17.1 to Angular 22.3 and refreshed the npm lockfile. The application was verified on Windows 10 with Node.js 26.
- Replaced hardcoded backend addresses with a relative API URL and a local development proxy.
- Connected file listing, uploads, downloads and previews to the new API. The client requests content by file ID and shows server upload and permission errors.
- Updated sign-in, session refresh and sign-out for the server's HttpOnly session cookie. The browser sends the access token on authenticated API calls.

For an existing checkout, use Node.js 26 and run `npm ci` in the inner `FileUpLoaderClient` directory. Start the upgraded API before starting Angular.

## Roadmap

### Angular fixes and interface

- Modernize the interface for mobile and desktop, including the layout, controls and file filters.
- Hide the public **Register** link after sign-in. Keep any administrator account-creation controls in the user management area.
- Restore the user list for roles allowed to see it. Show regular users their own role and reserve other users' roles for authorized administrators.
- Add a dedicated sign-in view with its own icon.
- Add a light and dark theme and a language switcher for English, Hungarian, German, Japanese and French. The client will own UI translations. The API can store the selected language and theme if preferences need to follow the account across devices.
- Add profile settings for display name, language and theme. Consider an optional birth name depending on the profile requirements.
- Consider user-defined labels for uploaded files as an optional extension.

### Refactoring and verification

- Separate sign-in, files, users and administration into feature areas. Reuse shared components, filtering controls and query models.
- Keep role checks on the server and use client-side checks to guide navigation and show available actions.
- Add a separate React + TypeScript client against the same API. Demonstrate interchangeability by uploading a file in Angular and finding and downloading it in React. The first React version will cover sign-in, the file list, upload and download.
- Extend the existing tests with scenarios for registration visibility, role-based user lists, filters, language and theme preferences, and the upload and download flow across clients.

### Final milestone

After the refactoring, feature work, React client and tests are complete, verify both clients against the server upgraded to .NET 10.

See the [server roadmap](https://github.com/LoginMatthew/FileuploaderServer#roadmap) for account approval, audit logs, administrator settings and backend tests.

## Copyright and usage

Copyright (c) 2024–2026 LoginMatthew. All rights reserved.

Fileuploader is a personal project for sharing files on a local network. No license is granted to copy, modify, distribute, or otherwise reuse the project. Public GitHub repositories may still be viewed and forked through GitHub as allowed by GitHub's Terms of Service. Third-party components remain subject to their respective licenses.
