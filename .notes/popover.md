```html
<div id="__primerPortalRoot__" style="z-index:1000;position:absolute;top:0;left:0;width:100%">
    <div style="position: relative; z-index: 1;">
        <div class="prc-Dialog-Backdrop-5Nt2U">
            <div role="dialog" class="prc-Dialog-Dialog-G8cDF">
                <div class="prc-Dialog-Header-f7Me-">
                    <div class="prc-Dialog-HeaderInner-H-fFY">
                        <div class="prc-Dialog-HeaderContent-mjAsn">
                            <h1 class="prc-Dialog-Title-M-iPn">Scan Results</h1></div>
                        <button class="prc-Button-ButtonBase-9n-Xk">
                            X
                        </button>
                    </div>
                </div>
                <div class="prc-ScrollableRegion-ScrollableRegion--xtjK prc-Dialog-DialogOverflowWrapper-JvHzz">
                    <div class="prc-Dialog-Body-bB903">
                        Hey
                    </div>
                </div>
                <div class="prc-Dialog-Footer-PMeQk">
                    <a href="https://google.com">TEST</a>
                </div>
            </div>
        </div>
    </div>
</div>
```
The annoying thing about this is that all these class names can just change at random.
As much as I hate it, should probably reinterpret the css and inject it.

We're also going to have to implement our own close functionality too, ugh.
Ugh.
```js
  const root = document.createElement("div");
  root.classList.add("aaInvisBG");
  const backdrop = document.createElement("div");
  backdrop.classList.add("prc-Dialog-Backdrop-5Nt2U");
  root.appendChild(backdrop);
```
