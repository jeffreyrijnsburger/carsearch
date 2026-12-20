# Deployment

The contents of `site/` are the complete website. Any web server that can serve static files will do. There is no database, no server code and nothing to configure at run time.

## Before you publish your own copy

`build.py` contains the public address in `BASE`. Change it and run `python3 build.py`. The address is used in the canonical links, the language links, the share image, `robots.txt` and the sitemap.

The site expects to live at the root of a domain. Paths such as `/app.js` and `/en/` are absolute.

## Headers

`site/web.config` sets these headers on IIS. On another server, set them yourself:

| Header | Value |
| --- | --- |
| `Content-Security-Policy` | `default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `no-referrer` |
| `Cache-Control` | `no-cache`, except for `/fonts/`, which can be kept for 30 days |

Serve `.txt` files as `text/plain; charset=utf-8`, because the documentation for AI agents contains accented letters.

`.js` files must be served as `text/javascript` and `.woff2` files as `font/woff2`. Browsers refuse JavaScript modules with the wrong type.

The server should also answer `/handleiding/` with `handleiding/index.html`, and use HTTPS. Without HTTPS, the browser does not allow the button that pastes from the clipboard.

## Visitor log

The privacy page says that the visitor log is off. Turn it off on your server too, or change the text in `src/privacy.*.html`. The page also names the hosting company, so change that for your own copy.

## Example: nginx

```nginx
server {
    listen 443 ssl;
    server_name carsearch.example.com;
    root /var/www/carsearch;
    index index.html;
    charset utf-8;
    access_log off;

    add_header Content-Security-Policy "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" always;
    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy no-referrer always;
    add_header Cache-Control no-cache always;

    location = /web.config { return 404; }
}
```

This example has not been used for the live site, which runs on IIS. Add your own certificate lines.

## Windows Server with IIS

The live site is published with `deploy/deploy.ps1`.

1. Run `python3 deploy/pack.py`. The folder `dist/` then holds `carsearch.zip`, `carsearch.sha256` and `deploy.ps1`.
2. Copy `dist/` to the server.
3. Run `deploy.ps1` there in an elevated PowerShell:

   ```powershell
   powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\deploy.ps1
   ```

4. Read the result in `status.json`, which the script writes next to itself. `success` is `true` when everything worked. Otherwise `stage` and `error` say where it stopped.

For your own server, change `$hostName` and `$root` at the top of the script first.

What the script does:

| Step | Details |
| --- | --- |
| Check | Stops if it is not elevated, if IIS cannot serve static files, or if another site already uses the host name |
| Copy | Compares the checksum and unpacks into a new folder under `releases\` |
| IIS | Creates the site and application pool the first time. Later runs only switch the site to the new folder |
| Visitor log | Turns it off for this site |
| Certificate | Requests one from Let's Encrypt with [win-acme](https://www.win-acme.com/) if the site has no HTTPS yet |
| Redirect | Sends HTTP to HTTPS, if the URL Rewrite module is installed |
| Clean up | Keeps the three newest releases |

### Going back to an earlier version

Point the site at one of the folders that are still there:

```powershell
Import-Module WebAdministration
Get-ChildItem C:\inetpub\Carsearch\releases
Set-ItemProperty IIS:\Sites\Carsearch -Name physicalPath -Value C:\inetpub\Carsearch\releases\<folder>
```

## After publishing

Check that these work:

- `/`, `/en/`, `/handleiding/` and `/en/guide/` open without errors in the browser console
- `http://` redirects to `https://`
- `/web.config` gives a 404
- `/sitemap.xml`, `/robots.txt` and `/llms.txt` show your own address
