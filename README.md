# Pizza Dough

A tiny Android app that scales a pizza dough recipe by number of pizzas.

- Base recipe: 500 g flour makes 3 pizzas, 65% hydration, 2.5% salt, 0.5% instant dry yeast.
- Pick the number of pizzas with − / +; flour, water, salt and yeast update in grams.
- "adjust ratios" lets you change flour per pizza, hydration, salt and yeast. Your settings are saved on the phone.

## Build

    ./app/build.sh      # writes PizzaDough.apk (needs the Android SDK build-tools 34 and JDK 17)
    node tests/app_test.js

The whole app is one page, `app/assets/index.html`, shown in a minimal Android WebView wrapper.
Keep `app/release.keystore` backed up privately: updates only install over the existing app if signed with it.
