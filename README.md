# Reaslity Verify

CAPTCHA sin cookies, invisible o con casilla. · Cookieless CAPTCHA, invisible or with a checkbox.

[Demo](https://reaslity.com/verify/demo) · [Documentación](https://docs.reaslity.com) · [Privacidad](https://reaslity.com/verify)

## Uso / Usage

Crea tus claves en [reaslity.com/dashboard](https://reaslity.com/dashboard) (API y Verify). Create your keys there.

```html
<form action="/contact" method="post">
  <input name="email" type="email" required>
  <div class="reaslity-verify" data-sitekey="rv_pk_..." data-mode="auto"></div>
  <button>Send</button>
</form>
<script src="https://api.reaslity.com/verify.js" async defer></script>
```

Confirma el token en tu servidor / Confirm the token on your server: [examples/server.mjs](examples/server.mjs).

Carga el script desde `api.reaslity.com`, así recibes las mejoras. `verify.js` se publica aquí para que puedas revisar qué hace en el navegador.
Load the script from `api.reaslity.com` to get updates. `verify.js` is here so you can audit what runs in the browser.

## Licencia / License

[MIT](LICENSE). El nombre y el logo de Reaslity no están incluidos. The Reaslity name and logo are not included.
