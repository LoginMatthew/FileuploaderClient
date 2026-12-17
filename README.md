# Fileuploader Client

Angular 22.3 and TypeScript browser client for the [Fileuploader Server](https://github.com/LoginMatthew/FileuploaderServer). It supports sign-in, public and private file sharing, one or multiple uploads, previews, downloads and account management.

## Companion projects

[Fileuploader Server](https://github.com/LoginMatthew/FileuploaderServer) is the ASP.NET Core 8 Web API that handles sign-in and sessions, enforces roles and file ownership, and provides upload, download and preview endpoints. It stores account and file metadata in MySQL or MariaDB and keeps the file contents on disk.

[Server setup and database initialization](https://github.com/LoginMatthew/FileuploaderServer#start-on-windows)

[Fileuploader React Client](https://github.com/LoginMatthew/FileuploaderClientReact) uses the same API. A file uploaded in Angular was verified by downloading it in React.

## Screenshots

Captured with sample data in a separate test database.

![Angular file overview in light mode](docs/screenshots/overview-light.webp)

| User directory | File upload and size limits |
| --- | --- |
| ![Angular user directory with sortable columns](docs/screenshots/users-light.webp) | ![Angular file upload page with the current upload size limits](docs/screenshots/qa-upload-desktop.jpg) |

### System settings and audit log

![Angular system settings and audit log in dark mode](docs/screenshots/settings-dark.webp)

### Mobile file library

<img src="docs/screenshots/files-mobile.webp" alt="Angular file library on a mobile screen" width="360">

## Languages

The interface is available in English, Hungarian, German, Japanese and French. The translations were prepared with the help of an external translation tool. The translations cover navigation, notifications, validation and API error messages. Browser-native controls follow the browser language.

The [translation catalogs](FileUpLoaderClient/src/app/shared/translations) contain one file per language, including localized error messages. Keep the same keys and placeholders in all five files when adding or updating copy.

## Start on Windows 10

Use **Node.js 26** and npm 11. Start the ASP.NET Core API on port 5003 by following the server README first. Open PowerShell in this repository and run:

```powershell
node --version
npm --version
cd FileUpLoaderClient
npm ci
npm start
```

Open [http://localhost:4200](http://localhost:4200). The Angular development proxy forwards `/api` to `http://localhost:5003`. Update `FileUpLoaderClient/proxy.conf.json` if the local API uses another port. In a deployed build, route `/api` to the server on the same HTTPS origin.

To upload, sign in with an approved User or Administrator account. Public registration requires an email address. An administrator approves the account and can grant upload access. Signed-in Guest accounts can browse and download public files. A private file is visible to the uploader and administrators. Uploads support up to 10 files per request. The upload page shows the current size limits, which an administrator can lower from the defaults of 25 MiB per file and 100 MiB total.

## Verify

```powershell
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

The production files are under `FileUpLoaderClient/dist/file-up-loader-client/browser`. The headless tests use Jasmine and Karma (both MIT) and require a local Chrome installation. See the [Angular version compatibility table](https://angular.dev/reference/versions).

## Upgrade and fixes

- Upgraded from Angular 17.1 to Angular 22.3 and refreshed the npm lockfile. The application was verified on Windows 10 with Node.js 26.
- Replaced hardcoded backend addresses with a relative API URL and a local development proxy.
- Connected file listing, uploads, downloads and previews to the new API. The client requests content by file ID and shows server upload and permission errors.
- Updated sign-in, session refresh and sign-out for the server's HttpOnly session cookie. The browser sends the access token on authenticated API calls.
- Added responsive navigation and file cards, shared file and user filters, and a dedicated sign-in screen. Public registration is available when signed out.
- Restored the user list for authorized accounts. Administrators can approve accounts and view roles. Regular users can see their own role.
- Added light and dark themes and English, Hungarian, German, Japanese and French across the app, including app messages, API errors, pagination and audit actions. Browser-native controls follow the browser language.
- The Upload page has modes for one file or multiple files. Use Ctrl when selecting several files on Windows. Optional file name and description are available when one file is selected.
- Sort the file list by name, uploader, date, type or visibility. Click a column heading to sort the user directory or audit log. Search the audit log by account, action or target.
- Added loading indicators and toast notifications built with the existing Bootstrap and ng-bootstrap packages. Both use the MIT license. No new notification package is required.
- File and account deletion uses a confirmation dialog. Administrators can search or filter deleted records and restore them after confirmation. Restored files retain their previous visibility.
- The profile stores theme, language, display name and optional birth name on the account. The navigation controls apply language and theme immediately. Save the settings in the profile to use them on another device.
- Added an administrator view for announcements, blocked file extensions, per-file and total upload sizes, hourly and daily upload counts, and audit history.
- Added browser tests for registration, navigation, user-list permissions, shared filters, profile preferences, delayed admin responses, translated errors and deletion confirmation. HTTP contract tests cover upload metadata, multiple files and download by file ID.

For an existing checkout, use Node.js 26 and run `npm ci` in the inner `FileUpLoaderClient` directory. Start the upgraded API before starting Angular.

## Roadmap

- Consider user-defined file labels as an optional later extension.

### Final milestone

After completing the remaining improvements, upgrade the server to .NET 10 and verify both clients against the upgraded API.

See the [server roadmap](https://github.com/LoginMatthew/FileuploaderServer#roadmap) for optional email confirmation and the API roadmap.

## Copyright and usage

Copyright (c) 2024–2026 LoginMatthew. All rights reserved.

Fileuploader is a personal project for sharing files on a local network. No license is granted to copy, modify, distribute, or otherwise reuse the project. Public GitHub repositories may still be viewed and forked through GitHub as allowed by GitHub's Terms of Service. Third-party components remain subject to their respective licenses.
