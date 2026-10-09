import { createHotContext as __vite__createHotContext } from "/@vite/client";import.meta.hot = __vite__createHotContext("/src/components/Dock.tsx");import.meta.env = {"ASSETS_PREFIX": undefined, "BASE_URL": "/", "DEV": true, "MODE": "development", "PROD": false, "SITE": undefined, "SSR": false};import __vite__cjsImport0_react_jsxDevRuntime from "/node_modules/.vite/deps/react_jsx-dev-runtime.js?v=e30e2259"; const Fragment = __vite__cjsImport0_react_jsxDevRuntime["Fragment"]; const jsxDEV = __vite__cjsImport0_react_jsxDevRuntime["jsxDEV"];
import * as RefreshRuntime from "/@react-refresh";
const inWebWorker = typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope;
let prevRefreshReg;
let prevRefreshSig;
if (import.meta.hot && !inWebWorker) {
  if (!window.$RefreshReg$) {
    throw new Error(
      "@vitejs/plugin-react can't detect preamble. Something is wrong."
    );
  }
  prevRefreshReg = window.$RefreshReg$;
  prevRefreshSig = window.$RefreshSig$;
  window.$RefreshReg$ = RefreshRuntime.getRefreshReg("D:/Project/congchuahiep-portfolio/src/components/Dock.tsx");
  window.$RefreshSig$ = RefreshRuntime.createSignatureFunctionForTransform;
}
var _s = $RefreshSig$(), _s2 = $RefreshSig$();
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform
} from "/node_modules/.vite/deps/motion_react.js?v=47325f17";
import __vite__cjsImport4_react from "/node_modules/.vite/deps/react.js?v=e30e2259"; const useCallback = __vite__cjsImport4_react["useCallback"]; const useRef = __vite__cjsImport4_react["useRef"]; const useState = __vite__cjsImport4_react["useState"];
import { tv } from "/node_modules/.vite/deps/tailwind-variants.js?v=379dda49";
import { useDarkMode } from "/src/hooks/useDarkMode.ts";
import { cn } from "/src/utils/index.ts";
import MotionDebugBar from "/src/components/MotionDebugBar.tsx";
import Modal, { ModalHeroIcon } from "/src/components/ui/Modal.tsx";
const BASE_WIDTH = 50;
const HOVER_WIDTH = 90;
const DISTANCE_LIMIT = 200;
const sampleApps = [
  {
    id: "zed",
    name: "Zed editor",
    iconLight: "/icons/zed-light.png",
    iconDark: "/icons/zed-dark.png"
  },
  {
    id: "notion",
    name: "Notion",
    iconLight: "/icons/notion-light.png",
    iconDark: "/icons/notion-dark.png"
  },
  {
    id: "excalidraw",
    name: "Excalidraw",
    iconLight: "/icons/excalidraw.png"
  },
  {
    id: "powertoys",
    name: "Powertoys",
    iconLight: "/icons/powertoys.png"
  },
  {
    id: "davinci-resolve",
    name: "DaVinci Resolve",
    iconLight: "/icons/davinci-resolve-light.png",
    iconDark: "/icons/davinci-resolve-dark.png"
  },
  {
    id: "youtube-music",
    name: "YouTube Music",
    iconLight: "/icons/youtube-music-light.png",
    iconDark: "/icons/youtube-music-dark.png"
  },
  {
    id: "raycast",
    name: "Raycast",
    iconLight: "/icons/raycast-light.png"
  }
];
const tooltip = tv({
  base: [
    "absolute -top-6 left-1/2 -translate-x-1/2",
    "px-3 py-1 bg-neutral-50/80 dark:bg-neutral-800/80 text-xs rounded-md backdrop-blur-2xl",
    "opacity-0 group-hover:opacity-100 transition-opacity duration-200",
    "pointer-events-none shadow-xs whitespace-nowrap z-50"
  ],
  variants: {
    hidden: {
      true: "opacity-0!",
      false: ""
    }
  },
  defaultVariants: {
    hidden: false
  }
});
function DockApp({
  mouseX,
  app,
  hidden,
  onOpen,
  registerEl
}) {
  _s();
  const isDark = useDarkMode();
  const ref = useRef(null);
  const setRef = useCallback(
    (node) => {
      ref.current = node;
      registerEl(app.id, node);
    },
    [app.id, registerEl]
  );
  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });
  const widthSync = useTransform(
    distance,
    [-DISTANCE_LIMIT, 0, DISTANCE_LIMIT],
    [BASE_WIDTH, HOVER_WIDTH, BASE_WIDTH]
  );
  const width = useSpring(widthSync, {
    mass: 0.1,
    stiffness: 150,
    damping: 12
  });
  return /* @__PURE__ */ jsxDEV(
    motion.div,
    {
      ref: setRef,
      style: { width },
      onClick: () => {
        const el = ref.current;
        if (el) onOpen(app, el.getBoundingClientRect());
      },
      className: "aspect-square cursor-pointer rounded-xl flex items-end justify-center relative group transition-colors",
      children: [
        /* @__PURE__ */ jsxDEV("div", { className: tooltip({ hidden }), children: app.name }, void 0, false, {
          fileName: "D:/Project/congchuahiep-portfolio/src/components/Dock.tsx",
          lineNumber: 163,
          columnNumber: 4
        }, this),
        /* @__PURE__ */ jsxDEV(
          "img",
          {
            src: isDark ? app.iconDark ?? app.iconLight : app.iconLight,
            alt: app.name,
            className: "size-full object-cover drop-shadow-lg hover:brightness-110",
            style: {
              opacity: hidden ? 0 : 1,
              transition: "opacity 120ms ease, filter 150ms ease"
            },
            draggable: false
          },
          void 0,
          false,
          {
            fileName: "D:/Project/congchuahiep-portfolio/src/components/Dock.tsx",
            lineNumber: 166,
            columnNumber: 4
          },
          this
        )
      ]
    },
    void 0,
    true,
    {
      fileName: "D:/Project/congchuahiep-portfolio/src/components/Dock.tsx",
      lineNumber: 153,
      columnNumber: 5
    },
    this
  );
}
_s(DockApp, "cfXsVilfoLbcr16EkIKSJ2jdapo=", false, function() {
  return [useDarkMode, useTransform, useTransform, useSpring];
});
_c = DockApp;
export default function Dock({ className }) {
  _s2();
  const mouseX = useMotionValue(Infinity);
  const isDark = useDarkMode();
  const [activeApp, setActiveApp] = useState(null);
  const [origin, setOrigin] = useState(null);
  const [closeOrigin, setCloseOrigin] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const iconEls = useRef(/* @__PURE__ */ new Map());
  const registerEl = useCallback((id, el) => {
    if (el) iconEls.current.set(id, el);
    else
      iconEls.current.delete(id);
  }, []);
  const handleOpen = useCallback(
    (app, rect) => {
      mouseX.set(Infinity);
      setCloseOrigin(null);
      setActiveApp(app);
      setOrigin(rect);
      setIsOpen(true);
    },
    [mouseX]
  );
  const handleClose = useCallback(() => {
    const el = activeApp ? iconEls.current.get(activeApp.id) : void 0;
    setCloseOrigin(el?.getBoundingClientRect() ?? null);
    setIsOpen(false);
  }, [activeApp]);
  const handleExited = useCallback(() => {
    setActiveApp(null);
    setOrigin(null);
    setCloseOrigin(null);
  }, []);
  const sourceId = activeApp?.id ?? null;
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(
      motion.div,
      {
        onMouseMove: (e) => mouseX.set(e.pageX),
        onMouseLeave: () => mouseX.set(Infinity),
        className: cn(
          "mx-auto flex h-17 items-end rounded-3xl bg-white/20 dark:bg-stone-900/40 px-3 pb-2",
          "backdrop-blur-xs border border-white/20 shadow-2xl",
          "inset-shadow-xs inset-shadow-white/50",
          className
        ),
        children: sampleApps.map(
          (app, index) => /* @__PURE__ */ jsxDEV(
            DockApp,
            {
              mouseX,
              app,
              hidden: app.id === sourceId,
              onOpen: handleOpen,
              registerEl
            },
            `${app.id}-${index}`,
            false,
            {
              fileName: "D:/Project/congchuahiep-portfolio/src/components/Dock.tsx",
              lineNumber: 235,
              columnNumber: 9
            },
            this
          )
        )
      },
      void 0,
      false,
      {
        fileName: "D:/Project/congchuahiep-portfolio/src/components/Dock.tsx",
        lineNumber: 224,
        columnNumber: 4
      },
      this
    ),
    /* @__PURE__ */ jsxDEV(
      Modal,
      {
        isOpen,
        onClose: handleClose,
        onExited: handleExited,
        origin,
        closeOrigin,
        children: [
          /* @__PURE__ */ jsxDEV(ModalHeroIcon, { className: "absolute left-5 top-5 z-10 size-12", children: activeApp && /* @__PURE__ */ jsxDEV(
            "img",
            {
              src: isDark ? activeApp.iconDark ?? activeApp.iconLight : activeApp.iconLight,
              alt: activeApp.name,
              className: "size-full object-contain drop-shadow-lg",
              draggable: false
            },
            void 0,
            false,
            {
              fileName: "D:/Project/congchuahiep-portfolio/src/components/Dock.tsx",
              lineNumber: 254,
              columnNumber: 11
            },
            this
          ) }, void 0, false, {
            fileName: "D:/Project/congchuahiep-portfolio/src/components/Dock.tsx",
            lineNumber: 252,
            columnNumber: 5
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "flex h-[40vh] w-[40vh] flex-col", children: /* @__PURE__ */ jsxDEV("div", { className: "flex h-12 items-center pl-14 text-lg font-medium", children: activeApp?.name }, void 0, false, {
            fileName: "D:/Project/congchuahiep-portfolio/src/components/Dock.tsx",
            lineNumber: 267,
            columnNumber: 6
          }, this) }, void 0, false, {
            fileName: "D:/Project/congchuahiep-portfolio/src/components/Dock.tsx",
            lineNumber: 266,
            columnNumber: 5
          }, this)
        ]
      },
      void 0,
      true,
      {
        fileName: "D:/Project/congchuahiep-portfolio/src/components/Dock.tsx",
        lineNumber: 245,
        columnNumber: 4
      },
      this
    ),
    import.meta.env.DEV && /* @__PURE__ */ jsxDEV(MotionDebugBar, {}, void 0, false, {
      fileName: "D:/Project/congchuahiep-portfolio/src/components/Dock.tsx",
      lineNumber: 272,
      columnNumber: 28
    }, this)
  ] }, void 0, true, {
    fileName: "D:/Project/congchuahiep-portfolio/src/components/Dock.tsx",
    lineNumber: 223,
    columnNumber: 5
  }, this);
}
_s2(Dock, "J9gno4wLFYnFop6Yrye41wsGCkg=", false, function() {
  return [useMotionValue, useDarkMode];
});
_c2 = Dock;
var _c, _c2;
$RefreshReg$(_c, "DockApp");
$RefreshReg$(_c2, "Dock");
if (import.meta.hot && !inWebWorker) {
  window.$RefreshReg$ = prevRefreshReg;
  window.$RefreshSig$ = prevRefreshSig;
}
if (import.meta.hot && !inWebWorker) {
  RefreshRuntime.__hmr_import(import.meta.url).then((currentExports) => {
    RefreshRuntime.registerExportsForReactRefresh("D:/Project/congchuahiep-portfolio/src/components/Dock.tsx", currentExports);
    import.meta.hot.accept((nextExports) => {
      if (!nextExports) return;
      const invalidateMessage = RefreshRuntime.validateRefreshBoundaryAndEnqueueUpdate("D:/Project/congchuahiep-portfolio/src/components/Dock.tsx", currentExports, nextExports);
      if (invalidateMessage) import.meta.hot.invalidate(invalidateMessage);
    });
  });
}

//# sourceMappingURL=data:application/json;base64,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QUFBO0FBQUE7QUFBQSxNQXpCRDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUEwQkE7QUFBQSxJQUNDOEQsWUFBWUMsSUFBSUMsT0FBTyx1QkFBQyxvQkFBRDtBQUFBO0FBQUE7QUFBQTtBQUFBLFdBQWU7QUFBQSxPQWpEeEM7QUFBQTtBQUFBO0FBQUE7QUFBQSxTQWtEQTtBQUVGO0FBQUMzQixJQS9GdUJGLE1BQUk7QUFBQSxVQUNacEQsZ0JBQ0FPLFdBQVc7QUFBQTtBQUFBMkUsTUFGSDlCO0FBQUksSUFBQUQsSUFBQStCO0FBQUFDLGFBQUFoQyxJQUFBO0FBQUFnQyxhQUFBRCxLQUFBIiwibmFtZXMiOlsibW90aW9uIiwidXNlTW90aW9uVmFsdWUiLCJ1c2VTcHJpbmciLCJ1c2VUcmFuc2Zvcm0iLCJ1c2VDYWxsYmFjayIsInVzZVJlZiIsInVzZVN0YXRlIiwidHYiLCJ1c2VEYXJrTW9kZSIsImNuIiwiTW90aW9uRGVidWdCYXIiLCJNb2RhbCIsIk1vZGFsSGVyb0ljb24iLCJCQVNFX1dJRFRIIiwiSE9WRVJfV0lEVEgiLCJESVNUQU5DRV9MSU1JVCIsInNhbXBsZUFwcHMiLCJpZCIsIm5hbWUiLCJpY29uTGlnaHQiLCJpY29uRGFyayIsInRvb2x0aXAiLCJiYXNlIiwidmFyaWFudHMiLCJoaWRkZW4iLCJ0cnVlIiwiZmFsc2UiLCJkZWZhdWx0VmFyaWFudHMiLCJEb2NrQXBwIiwibW91c2VYIiwiYXBwIiwib25PcGVuIiwicmVnaXN0ZXJFbCIsIl9zIiwiaXNEYXJrIiwicmVmIiwic2V0UmVmIiwibm9kZSIsImN1cnJlbnQiLCJkaXN0YW5jZSIsInZhbCIsImJvdW5kcyIsImdldEJvdW5kaW5nQ2xpZW50UmVjdCIsIngiLCJ3aWR0aCIsIndpZHRoU3luYyIsIm1hc3MiLCJzdGlmZm5lc3MiLCJkYW1waW5nIiwiZWwiLCJvcGFjaXR5IiwidHJhbnNpdGlvbiIsIl9jIiwiRG9jayIsImNsYXNzTmFtZSIsIl9zMiIsIkluZmluaXR5IiwiYWN0aXZlQXBwIiwic2V0QWN0aXZlQXBwIiwib3JpZ2luIiwic2V0T3JpZ2luIiwiY2xvc2VPcmlnaW4iLCJzZXRDbG9zZU9yaWdpbiIsImlzT3BlbiIsInNldElzT3BlbiIsImljb25FbHMiLCJNYXAiLCJzZXQiLCJkZWxldGUiLCJoYW5kbGVPcGVuIiwicmVjdCIsImhhbmRsZUNsb3NlIiwiZ2V0IiwidW5kZWZpbmVkIiwiaGFuZGxlRXhpdGVkIiwic291cmNlSWQiLCJlIiwicGFnZVgiLCJtYXAiLCJpbmRleCIsImltcG9ydCIsImVudiIsIkRFViIsIl9jMiIsIiRSZWZyZXNoUmVnJCJdLCJpZ25vcmVMaXN0IjpbXSwic291cmNlcyI6WyJEb2NrLnRzeCJdLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQge1xyXG5cdHR5cGUgTW90aW9uVmFsdWUsXHJcblx0bW90aW9uLFxyXG5cdHVzZU1vdGlvblZhbHVlLFxyXG5cdHVzZVNwcmluZyxcclxuXHR1c2VUcmFuc2Zvcm0sXHJcbn0gZnJvbSBcIm1vdGlvbi9yZWFjdFwiO1xyXG5pbXBvcnQgeyB1c2VDYWxsYmFjaywgdXNlUmVmLCB1c2VTdGF0ZSB9IGZyb20gXCJyZWFjdFwiO1xyXG5pbXBvcnQgeyB0diB9IGZyb20gXCJ0YWlsd2luZC12YXJpYW50c1wiO1xyXG5pbXBvcnQgeyB1c2VEYXJrTW9kZSB9IGZyb20gXCJAL2hvb2tzL3VzZURhcmtNb2RlXCI7XHJcbmltcG9ydCB7IGNuIH0gZnJvbSBcIkAvdXRpbHNcIjtcclxuaW1wb3J0IE1vdGlvbkRlYnVnQmFyIGZyb20gXCIuL01vdGlvbkRlYnVnQmFyXCI7XHJcbmltcG9ydCBNb2RhbCwgeyBNb2RhbEhlcm9JY29uIH0gZnJvbSBcIi4vdWkvTW9kYWxcIjtcclxuXHJcbmNvbnN0IEJBU0VfV0lEVEggPSA1MDsgLy8gS8OtY2ggdGjGsOG7m2MgY8ahIGLhuqNuXHJcbmNvbnN0IEhPVkVSX1dJRFRIID0gOTA7IC8vIEvDrWNoIHRoxrDhu5tjIGtoaSBob3ZlciB04buRaSDEkWFcclxuY29uc3QgRElTVEFOQ0VfTElNSVQgPSAyMDA7IC8vIFbDuW5nIOG6o25oIGjGsOG7n25nIHLhu5luZyBoxqFuIMSR4buDIG3GsOG7o3QgaMahblxyXG5cclxudHlwZSBEb2NrQXBwVHlwZSA9IHtcclxuXHRpZDogc3RyaW5nO1xyXG5cdG5hbWU6IHN0cmluZztcclxuXHRpY29uTGlnaHQ6IHN0cmluZztcclxuXHRpY29uRGFyaz86IHN0cmluZztcclxufTtcclxuXHJcbi8vIC0tLSBE4buvIGxp4buHdSBj4bunYSBi4bqhbiAtLS1cclxuY29uc3Qgc2FtcGxlQXBwczogRG9ja0FwcFR5cGVbXSA9IFtcclxuXHR7XHJcblx0XHRpZDogXCJ6ZWRcIixcclxuXHRcdG5hbWU6IFwiWmVkIGVkaXRvclwiLFxyXG5cdFx0aWNvbkxpZ2h0OiBcIi9pY29ucy96ZWQtbGlnaHQucG5nXCIsXHJcblx0XHRpY29uRGFyazogXCIvaWNvbnMvemVkLWRhcmsucG5nXCIsXHJcblx0fSxcclxuXHR7XHJcblx0XHRpZDogXCJub3Rpb25cIixcclxuXHRcdG5hbWU6IFwiTm90aW9uXCIsXHJcblx0XHRpY29uTGlnaHQ6IFwiL2ljb25zL25vdGlvbi1saWdodC5wbmdcIixcclxuXHRcdGljb25EYXJrOiBcIi9pY29ucy9ub3Rpb24tZGFyay5wbmdcIixcclxuXHR9LFxyXG5cdHtcclxuXHRcdGlkOiBcImV4Y2FsaWRyYXdcIixcclxuXHRcdG5hbWU6IFwiRXhjYWxpZHJhd1wiLFxyXG5cdFx0aWNvbkxpZ2h0OiBcIi9pY29ucy9leGNhbGlkcmF3LnBuZ1wiLFxyXG5cdH0sXHJcblx0e1xyXG5cdFx0aWQ6IFwicG93ZXJ0b3lzXCIsXHJcblx0XHRuYW1lOiBcIlBvd2VydG95c1wiLFxyXG5cdFx0aWNvbkxpZ2h0OiBcIi9pY29ucy9wb3dlcnRveXMucG5nXCIsXHJcblx0fSxcclxuXHR7XHJcblx0XHRpZDogXCJkYXZpbmNpLXJlc29sdmVcIixcclxuXHRcdG5hbWU6IFwiRGFWaW5jaSBSZXNvbHZlXCIsXHJcblx0XHRpY29uTGlnaHQ6IFwiL2ljb25zL2RhdmluY2ktcmVzb2x2ZS1saWdodC5wbmdcIixcclxuXHRcdGljb25EYXJrOiBcIi9pY29ucy9kYXZpbmNpLXJlc29sdmUtZGFyay5wbmdcIixcclxuXHR9LFxyXG5cdHtcclxuXHRcdGlkOiBcInlvdXR1YmUtbXVzaWNcIixcclxuXHRcdG5hbWU6IFwiWW91VHViZSBNdXNpY1wiLFxyXG5cdFx0aWNvbkxpZ2h0OiBcIi9pY29ucy95b3V0dWJlLW11c2ljLWxpZ2h0LnBuZ1wiLFxyXG5cdFx0aWNvbkRhcms6IFwiL2ljb25zL3lvdXR1YmUtbXVzaWMtZGFyay5wbmdcIixcclxuXHR9LFxyXG5cdHtcclxuXHRcdGlkOiBcInJheWNhc3RcIixcclxuXHRcdG5hbWU6IFwiUmF5Y2FzdFwiLFxyXG5cdFx0aWNvbkxpZ2h0OiBcIi9pY29ucy9yYXljYXN0LWxpZ2h0LnBuZ1wiLFxyXG5cdH0sXHJcbl07XHJcblxyXG5jb25zdCB0b29sdGlwID0gdHYoe1xyXG5cdGJhc2U6IFtcclxuXHRcdFwiYWJzb2x1dGUgLXRvcC02IGxlZnQtMS8yIC10cmFuc2xhdGUteC0xLzJcIixcclxuXHRcdFwicHgtMyBweS0xIGJnLW5ldXRyYWwtNTAvODAgZGFyazpiZy1uZXV0cmFsLTgwMC84MCB0ZXh0LXhzIHJvdW5kZWQtbWQgYmFja2Ryb3AtYmx1ci0yeGxcIixcclxuXHRcdFwib3BhY2l0eS0wIGdyb3VwLWhvdmVyOm9wYWNpdHktMTAwIHRyYW5zaXRpb24tb3BhY2l0eSBkdXJhdGlvbi0yMDBcIixcclxuXHRcdFwicG9pbnRlci1ldmVudHMtbm9uZSBzaGFkb3cteHMgd2hpdGVzcGFjZS1ub3dyYXAgei01MFwiLFxyXG5cdF0sXHJcblx0dmFyaWFudHM6IHtcclxuXHRcdGhpZGRlbjoge1xyXG5cdFx0XHR0cnVlOiBcIm9wYWNpdHktMCFcIixcclxuXHRcdFx0ZmFsc2U6IFwiXCIsXHJcblx0XHR9LFxyXG5cdH0sXHJcblx0ZGVmYXVsdFZhcmlhbnRzOiB7XHJcblx0XHRoaWRkZW46IGZhbHNlLFxyXG5cdH0sXHJcbn0pO1xyXG5cclxuZnVuY3Rpb24gRG9ja0FwcCh7XHJcblx0bW91c2VYLFxyXG5cdGFwcCxcclxuXHRoaWRkZW4sXHJcblx0b25PcGVuLFxyXG5cdHJlZ2lzdGVyRWwsXHJcbn06IHtcclxuXHRtb3VzZVg6IE1vdGlvblZhbHVlO1xyXG5cdGFwcDogRG9ja0FwcFR5cGU7XHJcblx0LyoqIMSQYW5nIMSRxrDhu6NjIMSR4bqhaSBkaeG7h24gYuG7n2kgbOG7m3AgYmF5IHRyb25nIE1vZGFsIOKGkiDhuqluIGljb24gZ+G7kWMuICovXHJcblx0aGlkZGVuOiBib29sZWFuO1xyXG5cdG9uT3BlbjogKGFwcDogRG9ja0FwcFR5cGUsIHJlY3Q6IERPTVJlY3QpID0+IHZvaWQ7XHJcblx0LyoqIENobyBjaGEgZ2nhu68gdGhhbSBjaGnhur91IHThu5tpIHBo4bqnbiB04butLCDEkeG7gyDEkW8gcmVjdCBsw7pjIMSRw7NuZy4gKi9cclxuXHRyZWdpc3RlckVsOiAoaWQ6IHN0cmluZywgZWw6IEhUTUxEaXZFbGVtZW50IHwgbnVsbCkgPT4gdm9pZDtcclxufSkge1xyXG5cdGNvbnN0IGlzRGFyayA9IHVzZURhcmtNb2RlKCk7XHJcblx0Y29uc3QgcmVmID0gdXNlUmVmPEhUTUxEaXZFbGVtZW50PihudWxsKTtcclxuXHJcblx0Y29uc3Qgc2V0UmVmID0gdXNlQ2FsbGJhY2soXHJcblx0XHQobm9kZTogSFRNTERpdkVsZW1lbnQgfCBudWxsKSA9PiB7XHJcblx0XHRcdHJlZi5jdXJyZW50ID0gbm9kZTtcclxuXHRcdFx0cmVnaXN0ZXJFbChhcHAuaWQsIG5vZGUpO1xyXG5cdFx0fSxcclxuXHRcdFthcHAuaWQsIHJlZ2lzdGVyRWxdLFxyXG5cdCk7XHJcblxyXG5cdC8vIFTDrW5oIGtob+G6o25nIGPDoWNoIGNodeG7mXRcclxuXHRjb25zdCBkaXN0YW5jZSA9IHVzZVRyYW5zZm9ybShtb3VzZVgsICh2YWwpID0+IHtcclxuXHRcdGNvbnN0IGJvdW5kcyA9IHJlZi5jdXJyZW50Py5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKSA/PyB7IHg6IDAsIHdpZHRoOiAwIH07XHJcblx0XHRyZXR1cm4gdmFsIC0gYm91bmRzLnggLSBib3VuZHMud2lkdGggLyAyO1xyXG5cdH0pO1xyXG5cclxuXHQvLyBCaeG6v24gxJHhu5VpIGvDrWNoIHRoxrDhu5tjIGljb25cclxuXHRjb25zdCB3aWR0aFN5bmMgPSB1c2VUcmFuc2Zvcm0oXHJcblx0XHRkaXN0YW5jZSxcclxuXHRcdFstRElTVEFOQ0VfTElNSVQsIDAsIERJU1RBTkNFX0xJTUlUXSxcclxuXHRcdFtCQVNFX1dJRFRILCBIT1ZFUl9XSURUSCwgQkFTRV9XSURUSF0sXHJcblx0KTtcclxuXHJcblx0Ly8gVGjDqm0gxJHhu5kgbuG6o3kgduG6rXQgbMO9IChTcHJpbmcpXHJcblx0Y29uc3Qgd2lkdGggPSB1c2VTcHJpbmcod2lkdGhTeW5jLCB7XHJcblx0XHRtYXNzOiAwLjEsXHJcblx0XHRzdGlmZm5lc3M6IDE1MCxcclxuXHRcdGRhbXBpbmc6IDEyLFxyXG5cdH0pO1xyXG5cclxuXHRyZXR1cm4gKFxyXG5cdFx0PG1vdGlvbi5kaXZcclxuXHRcdFx0cmVmPXtzZXRSZWZ9XHJcblx0XHRcdHN0eWxlPXt7IHdpZHRoIH19XHJcblx0XHRcdG9uQ2xpY2s9eygpID0+IHtcclxuXHRcdFx0XHRjb25zdCBlbCA9IHJlZi5jdXJyZW50O1xyXG5cdFx0XHRcdGlmIChlbCkgb25PcGVuKGFwcCwgZWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCkpO1xyXG5cdFx0XHR9fVxyXG5cdFx0XHRjbGFzc05hbWU9XCJhc3BlY3Qtc3F1YXJlIGN1cnNvci1wb2ludGVyIHJvdW5kZWQteGwgZmxleCBpdGVtcy1lbmQganVzdGlmeS1jZW50ZXIgcmVsYXRpdmUgZ3JvdXAgdHJhbnNpdGlvbi1jb2xvcnNcIlxyXG5cdFx0PlxyXG5cdFx0XHR7LyogVG9vbHRpcCB0w6puIOG7qW5nIGThu6VuZyAoSGnhu4duIGzDqm4ga2hpIGhvdmVyKSAqL31cclxuXHRcdFx0PGRpdiBjbGFzc05hbWU9e3Rvb2x0aXAoeyBoaWRkZW4gfSl9PnthcHAubmFtZX08L2Rpdj5cclxuXHJcblx0XHRcdHsvKiBJY29uIEltYWdlICovfVxyXG5cdFx0XHQ8aW1nXHJcblx0XHRcdFx0c3JjPXtpc0RhcmsgPyAoYXBwLmljb25EYXJrID8/IGFwcC5pY29uTGlnaHQpIDogYXBwLmljb25MaWdodH1cclxuXHRcdFx0XHRhbHQ9e2FwcC5uYW1lfVxyXG5cdFx0XHRcdGNsYXNzTmFtZT1cInNpemUtZnVsbCBvYmplY3QtY292ZXIgZHJvcC1zaGFkb3ctbGcgaG92ZXI6YnJpZ2h0bmVzcy0xMTBcIlxyXG5cdFx0XHRcdHN0eWxlPXt7XHJcblx0XHRcdFx0XHRvcGFjaXR5OiBoaWRkZW4gPyAwIDogMSxcclxuXHRcdFx0XHRcdHRyYW5zaXRpb246IFwib3BhY2l0eSAxMjBtcyBlYXNlLCBmaWx0ZXIgMTUwbXMgZWFzZVwiLFxyXG5cdFx0XHRcdH19XHJcblx0XHRcdFx0ZHJhZ2dhYmxlPXtmYWxzZX1cclxuXHRcdFx0Lz5cclxuXHRcdDwvbW90aW9uLmRpdj5cclxuXHQpO1xyXG59XHJcblxyXG5leHBvcnQgZGVmYXVsdCBmdW5jdGlvbiBEb2NrKHsgY2xhc3NOYW1lIH06IHsgY2xhc3NOYW1lPzogc3RyaW5nIH0pIHtcclxuXHRjb25zdCBtb3VzZVggPSB1c2VNb3Rpb25WYWx1ZShJbmZpbml0eSk7XHJcblx0Y29uc3QgaXNEYXJrID0gdXNlRGFya01vZGUoKTtcclxuXHRjb25zdCBbYWN0aXZlQXBwLCBzZXRBY3RpdmVBcHBdID0gdXNlU3RhdGU8RG9ja0FwcFR5cGUgfCBudWxsPihudWxsKTtcclxuXHRjb25zdCBbb3JpZ2luLCBzZXRPcmlnaW5dID0gdXNlU3RhdGU8RE9NUmVjdCB8IG51bGw+KG51bGwpO1xyXG5cdGNvbnN0IFtjbG9zZU9yaWdpbiwgc2V0Q2xvc2VPcmlnaW5dID0gdXNlU3RhdGU8RE9NUmVjdCB8IG51bGw+KG51bGwpO1xyXG5cdGNvbnN0IFtpc09wZW4sIHNldElzT3Blbl0gPSB1c2VTdGF0ZShmYWxzZSk7XHJcblx0Y29uc3QgaWNvbkVscyA9IHVzZVJlZjxNYXA8c3RyaW5nLCBIVE1MRGl2RWxlbWVudD4+KG5ldyBNYXAoKSk7XHJcblxyXG5cdGNvbnN0IHJlZ2lzdGVyRWwgPSB1c2VDYWxsYmFjaygoaWQ6IHN0cmluZywgZWw6IEhUTUxEaXZFbGVtZW50IHwgbnVsbCkgPT4ge1xyXG5cdFx0aWYgKGVsKSBpY29uRWxzLmN1cnJlbnQuc2V0KGlkLCBlbCk7XHJcblx0XHRlbHNlIGljb25FbHMuY3VycmVudC5kZWxldGUoaWQpO1xyXG5cdH0sIFtdKTtcclxuXHJcblx0Y29uc3QgaGFuZGxlT3BlbiA9IHVzZUNhbGxiYWNrKFxyXG5cdFx0KGFwcDogRG9ja0FwcFR5cGUsIHJlY3Q6IERPTVJlY3QpID0+IHtcclxuXHRcdFx0Ly8gQ2hvIGRvY2sgduG7gSBrw61jaCB0aMaw4bubYyBuZ2jhu4kgbmdheSBraGkgbeG7nywgxJHhu4MgbMO6YyDEkcOzbmcgxJFvIMSRxrDhu6NjIMSRw7puZy5cclxuXHRcdFx0bW91c2VYLnNldChJbmZpbml0eSk7XHJcblx0XHRcdHNldENsb3NlT3JpZ2luKG51bGwpO1xyXG5cdFx0XHRzZXRBY3RpdmVBcHAoYXBwKTtcclxuXHRcdFx0c2V0T3JpZ2luKHJlY3QpO1xyXG5cdFx0XHRzZXRJc09wZW4odHJ1ZSk7XHJcblx0XHR9LFxyXG5cdFx0W21vdXNlWF0sXHJcblx0KTtcclxuXHJcblx0Y29uc3QgaGFuZGxlQ2xvc2UgPSB1c2VDYWxsYmFjaygoKSA9PiB7XHJcblx0XHQvLyDEkG8gbOG6oWkgcmVjdCBpY29uIGzDumMgbsOgeSAoxJHDoyBo4bq/dCBob3ZlcikgbMOgbSDEkcOtY2ggY2hvIGFuaW1hdGlvbiDEkcOzbmcuXHJcblx0XHRjb25zdCBlbCA9IGFjdGl2ZUFwcCA/IGljb25FbHMuY3VycmVudC5nZXQoYWN0aXZlQXBwLmlkKSA6IHVuZGVmaW5lZDtcclxuXHRcdHNldENsb3NlT3JpZ2luKGVsPy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKSA/PyBudWxsKTtcclxuXHRcdHNldElzT3BlbihmYWxzZSk7XHJcblx0fSwgW2FjdGl2ZUFwcF0pO1xyXG5cclxuXHQvLyBDaOG7iSB0cuG6oyBpY29uIGfhu5FjIHbhu4EgRG9jayBzYXUga2hpIGzhu5twIGJheSDEkcOjIMSRw6FwIHhvbmcuXHJcblx0Y29uc3QgaGFuZGxlRXhpdGVkID0gdXNlQ2FsbGJhY2soKCkgPT4ge1xyXG5cdFx0c2V0QWN0aXZlQXBwKG51bGwpO1xyXG5cdFx0c2V0T3JpZ2luKG51bGwpO1xyXG5cdFx0c2V0Q2xvc2VPcmlnaW4obnVsbCk7XHJcblx0fSwgW10pO1xyXG5cclxuXHRjb25zdCBzb3VyY2VJZCA9IGFjdGl2ZUFwcD8uaWQgPz8gbnVsbDtcclxuXHJcblx0cmV0dXJuIChcclxuXHRcdDw+XHJcblx0XHRcdDxtb3Rpb24uZGl2XHJcblx0XHRcdFx0b25Nb3VzZU1vdmU9eyhlKSA9PiBtb3VzZVguc2V0KGUucGFnZVgpfVxyXG5cdFx0XHRcdG9uTW91c2VMZWF2ZT17KCkgPT4gbW91c2VYLnNldChJbmZpbml0eSl9XHJcblx0XHRcdFx0Y2xhc3NOYW1lPXtjbihcclxuXHRcdFx0XHRcdFwibXgtYXV0byBmbGV4IGgtMTcgaXRlbXMtZW5kIHJvdW5kZWQtM3hsIGJnLXdoaXRlLzIwIGRhcms6Ymctc3RvbmUtOTAwLzQwIHB4LTMgcGItMlwiLFxyXG5cdFx0XHRcdFx0XCJiYWNrZHJvcC1ibHVyLXhzIGJvcmRlciBib3JkZXItd2hpdGUvMjAgc2hhZG93LTJ4bFwiLFxyXG5cdFx0XHRcdFx0XCJpbnNldC1zaGFkb3cteHMgaW5zZXQtc2hhZG93LXdoaXRlLzUwXCIsXHJcblx0XHRcdFx0XHRjbGFzc05hbWUsXHJcblx0XHRcdFx0KX1cclxuXHRcdFx0PlxyXG5cdFx0XHRcdHtzYW1wbGVBcHBzLm1hcCgoYXBwLCBpbmRleCkgPT4gKFxyXG5cdFx0XHRcdFx0PERvY2tBcHBcclxuXHRcdFx0XHRcdFx0a2V5PXtgJHthcHAuaWR9LSR7aW5kZXh9YH1cclxuXHRcdFx0XHRcdFx0bW91c2VYPXttb3VzZVh9XHJcblx0XHRcdFx0XHRcdGFwcD17YXBwfVxyXG5cdFx0XHRcdFx0XHRoaWRkZW49e2FwcC5pZCA9PT0gc291cmNlSWR9XHJcblx0XHRcdFx0XHRcdG9uT3Blbj17aGFuZGxlT3Blbn1cclxuXHRcdFx0XHRcdFx0cmVnaXN0ZXJFbD17cmVnaXN0ZXJFbH1cclxuXHRcdFx0XHRcdC8+XHJcblx0XHRcdFx0KSl9XHJcblx0XHRcdDwvbW90aW9uLmRpdj5cclxuXHRcdFx0PE1vZGFsXHJcblx0XHRcdFx0aXNPcGVuPXtpc09wZW59XHJcblx0XHRcdFx0b25DbG9zZT17aGFuZGxlQ2xvc2V9XHJcblx0XHRcdFx0b25FeGl0ZWQ9e2hhbmRsZUV4aXRlZH1cclxuXHRcdFx0XHRvcmlnaW49e29yaWdpbn1cclxuXHRcdFx0XHRjbG9zZU9yaWdpbj17Y2xvc2VPcmlnaW59XHJcblx0XHRcdD5cclxuXHRcdFx0XHQ8TW9kYWxIZXJvSWNvbiBjbGFzc05hbWU9XCJhYnNvbHV0ZSBsZWZ0LTUgdG9wLTUgei0xMCBzaXplLTEyXCI+XHJcblx0XHRcdFx0XHR7YWN0aXZlQXBwICYmIChcclxuXHRcdFx0XHRcdFx0PGltZ1xyXG5cdFx0XHRcdFx0XHRcdHNyYz17XHJcblx0XHRcdFx0XHRcdFx0XHRpc0RhcmtcclxuXHRcdFx0XHRcdFx0XHRcdFx0PyAoYWN0aXZlQXBwLmljb25EYXJrID8/IGFjdGl2ZUFwcC5pY29uTGlnaHQpXHJcblx0XHRcdFx0XHRcdFx0XHRcdDogYWN0aXZlQXBwLmljb25MaWdodFxyXG5cdFx0XHRcdFx0XHRcdH1cclxuXHRcdFx0XHRcdFx0XHRhbHQ9e2FjdGl2ZUFwcC5uYW1lfVxyXG5cdFx0XHRcdFx0XHRcdGNsYXNzTmFtZT1cInNpemUtZnVsbCBvYmplY3QtY29udGFpbiBkcm9wLXNoYWRvdy1sZ1wiXHJcblx0XHRcdFx0XHRcdFx0ZHJhZ2dhYmxlPXtmYWxzZX1cclxuXHRcdFx0XHRcdFx0Lz5cclxuXHRcdFx0XHRcdCl9XHJcblx0XHRcdFx0PC9Nb2RhbEhlcm9JY29uPlxyXG5cdFx0XHRcdDxkaXYgY2xhc3NOYW1lPVwiZmxleCBoLVs0MHZoXSB3LVs0MHZoXSBmbGV4LWNvbFwiPlxyXG5cdFx0XHRcdFx0PGRpdiBjbGFzc05hbWU9XCJmbGV4IGgtMTIgaXRlbXMtY2VudGVyIHBsLTE0IHRleHQtbGcgZm9udC1tZWRpdW1cIj5cclxuXHRcdFx0XHRcdFx0e2FjdGl2ZUFwcD8ubmFtZX1cclxuXHRcdFx0XHRcdDwvZGl2PlxyXG5cdFx0XHRcdDwvZGl2PlxyXG5cdFx0XHQ8L01vZGFsPlxyXG5cdFx0XHR7aW1wb3J0Lm1ldGEuZW52LkRFViAmJiA8TW90aW9uRGVidWdCYXIgLz59XHJcblx0XHQ8Lz5cclxuXHQpO1xyXG59XHJcbiJdLCJmaWxlIjoiRDovUHJvamVjdC9jb25nY2h1YWhpZXAtcG9ydGZvbGlvL3NyYy9jb21wb25lbnRzL0RvY2sudHN4In0=