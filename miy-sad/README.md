# Мій сад

Особистий застосунок для систематизації робіт у саду. Адреса: https://line12line.github.io/miy-sad/

- `index.html`: увесь інтерфейс (одна сторінка).
- Дані та фото: Supabase, проєкт `miy-sad-kolonshchyna` (`pzeiqlvwhdnynejehwki`). Сад зберігається в `public.garden_state` через функцію `save_garden_state` з перевіркою версії, щоб зміни з різних пристроїв не затирали одна одну. Кожна зміна, не частіше ніж раз на годину, зберігає попередню версію в `app_private.garden_state_history` (останні 60).
- Серверні функції (GPT, завантаження фото, погода): Vercel, проєкт `miy-sad-kolonshchyna`, адреса `https://miy-sad-kolonshchyna.vercel.app/api/*`. Запити з `line12line.github.io` дозволено правилами CORS у `vercel.json` проєкту.
- `.github/workflows/miy-sad-keepalive.yml`: запит до бази кожні 4 години, щоб безкоштовний Supabase не призупинявся.
