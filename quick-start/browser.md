# On a web page

Draw a diagram on any web page. The page holds a `mariner` block, and one call draws it.

You get a diagram like this, which the reader can pan and zoom:

```mariner
cloud internet "Internet"
server web "Web"
internet --> web : HTTPS
```

Install the library from npm:

```sh
npm install mariner-js
```

The code on this page is a runnable project in [`quick-starts/browser`](https://github.com/IORoot/mariner-docs/tree/main/quick-starts/browser).

The page is `index.html`:

<<< ../quick-starts/browser/index.html

The script draws every `mariner` block on the page. It is `main.ts`:

<<< ../quick-starts/browser/main.ts

`run()` is documented in [`run`](/reference/mariner#run). It returns the views it drew, so you can hold on to one to change the diagram later.

To see the page, run it with a bundler such as Vite: `npx vite`.
