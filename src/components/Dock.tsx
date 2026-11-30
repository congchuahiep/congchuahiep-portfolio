import {
  type MotionValue,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { useCallback, useRef, useState } from "react";
import { cn } from "tailwind-variants";
import { useDarkMode } from "@/hooks/useDarkMode";
import MotionDebugBar from "./MotionDebugBar";
import Modal, { ModalHeroIcon } from "./ui/Modal";

const DOCK_APP_BASE_WIDTH = 50;
const DOCK_APP_HOVER_WIDTH = 90;
const DOCK_APP_DISTANCE_LIMIT = 200;

type DockAppType = {
  id: string;
  name: string;
  iconLight: string;
  iconDark?: string;
};

const sampleApps: DockAppType[] = [
  {
    id: "zed",
    name: "Zed editor",
    iconLight: "/icons/zed-light.png",
    iconDark: "/icons/zed-dark.png",
  },
  {
    id: "notion",
    name: "Notion",
    iconLight: "/icons/notion-light.png",
    iconDark: "/icons/notion-dark.png",
  },
  {
    id: "excalidraw",
    name: "Excalidraw",
    iconLight: "/icons/excalidraw.png",
  },
  {
    id: "powertoys",
    name: "Powertoys",
    iconLight: "/icons/powertoys.png",
  },
  {
    id: "davinci-resolve",
    name: "DaVinci Resolve",
    iconLight: "/icons/davinci-resolve-light.png",
    iconDark: "/icons/davinci-resolve-dark.png",
  },
  {
    id: "youtube-music",
    name: "YouTube Music",
    iconLight: "/icons/youtube-music-light.png",
    iconDark: "/icons/youtube-music-dark.png",
  },
  {
    id: "raycast",
    name: "Raycast",
    iconLight: "/icons/raycast-light.png",
  },
];

function DockApp({
  mouseX,
  app,
  hidden,
  onOpen,
  registerEl,
}: {
  mouseX: MotionValue;
  app: DockAppType;
  hidden: boolean;
  onOpen: (app: DockAppType, rect: DOMRect) => void;
  /**
   * Cho cha giữ tham chiếu tới phần tử, để đo rect lúc đóng.
   */
  registerEl: (id: string, el: HTMLDivElement | null) => void;
}) {
  const isDark = useDarkMode();
  const ref = useRef<HTMLDivElement>(null);

  const setRef = useCallback(
    (node: HTMLDivElement | null) => {
      ref.current = node;
      registerEl(app.id, node);
    },
    [app.id, registerEl],
  );

  // Tính khoảng cách chuột
  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  // Biến đổi kích thước icon
  const widthSync = useTransform(
    distance,
    [-DOCK_APP_DISTANCE_LIMIT, 0, DOCK_APP_DISTANCE_LIMIT],
    [DOCK_APP_BASE_WIDTH, DOCK_APP_HOVER_WIDTH, DOCK_APP_BASE_WIDTH],
  );

  // Thêm độ nảy vật lý (Spring)
  const width = useSpring(widthSync, {
    mass: 0.1,
    stiffness: 150,
    damping: 12,
  });

  return (
    <motion.div
      ref={setRef}
      style={{ width }}
      data-cuelume-open="open"
      onClick={() => {
        const el = ref.current;
        if (el) onOpen(app, el.getBoundingClientRect());
      }}
      className="aspect-square cursor-pointer rounded-xl flex items-end justify-center relative group transition-colors"
    >
      {/* Tooltip tên ứng dụng (Hiện lên khi hover) */}
      <div
        className={cn(
          "absolute -top-6 left-1/2 -translate-x-1/2",
          "px-3 py-1 bg-neutral-50/80 dark:bg-neutral-800/80 text-xs rounded-md backdrop-blur-2xl",
          "opacity-0 group-hover:opacity-100 transition-opacity duration-200",
          "pointer-events-none shadow-xs whitespace-nowrap z-50",
          hidden && "opacity-0!",
        )}
      >
        {app.name}
      </div>

      {/* Icon Image */}
      <img
        src={isDark ? (app.iconDark ?? app.iconLight) : app.iconLight}
        alt={app.name}
        className="size-full object-cover drop-shadow-lg hover:brightness-110"
        style={{
          opacity: hidden ? 0 : 1,
          transition: "filter 150ms ease",
        }}
        draggable={false}
      />
    </motion.div>
  );
}

export default function Dock({ className }: { className?: string }) {
  const mouseX = useMotionValue(Infinity);
  const isDark = useDarkMode();
  const [activeApp, setActiveApp] = useState<DockAppType | null>(null);
  const [origin, setOrigin] = useState<DOMRect | null>(null);
  const [closeOrigin, setCloseOrigin] = useState<DOMRect | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const iconEls = useRef<Map<string, HTMLDivElement>>(new Map());

  const registerEl = useCallback((id: string, el: HTMLDivElement | null) => {
    if (el) iconEls.current.set(id, el);
    else iconEls.current.delete(id);
  }, []);

  const handleOpen = useCallback(
    (app: DockAppType, rect: DOMRect) => {
      mouseX.set(Infinity);
      setCloseOrigin(null);
      setActiveApp(app);
      setOrigin(rect);
      setIsOpen(true);
    },
    [mouseX],
  );

  const handleClose = useCallback(() => {
    const el = activeApp ? iconEls.current.get(activeApp.id) : undefined;
    setCloseOrigin(el?.getBoundingClientRect() ?? null);
    setIsOpen(false);
  }, [activeApp]);

  const handleExited = useCallback(() => {
    setActiveApp(null);
    setOrigin(null);
    setCloseOrigin(null);
  }, []);

  const sourceId = activeApp?.id ?? null;

  return (
    <>
      <motion.div
        onMouseMove={(e) => mouseX.set(e.pageX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className={cn(
          "mx-auto flex h-17 items-end rounded-3xl bg-white/20 dark:bg-stone-900/40 px-3 pb-2",
          "backdrop-blur-xs border border-white/20 shadow-2xl",
          "inset-shadow-xs inset-shadow-white/50",
          className,
        )}
      >
        {sampleApps.map((app, index) => (
          <DockApp
            key={`${app.id}-${index}`}
            mouseX={mouseX}
            app={app}
            hidden={app.id === sourceId}
            onOpen={handleOpen}
            registerEl={registerEl}
          />
        ))}
      </motion.div>
      <Modal
        isOpen={isOpen}
        isLift
        onClose={handleClose}
        onExited={handleExited}
        origin={origin}
        closeOrigin={closeOrigin}
        panelClassName="h-[70vh] w-full max-w-3xl relative"
      >
        <ModalHeroIcon className="absolute left-5 top-5 z-10 size-8">
          {activeApp && (
            <img
              src={
                isDark
                  ? (activeApp.iconDark ?? activeApp.iconLight)
                  : activeApp.iconLight
              }
              alt={activeApp.name}
              className="size-full object-contain drop-shadow-lg"
              draggable={false}
            />
          )}
        </ModalHeroIcon>

        <div className="flex flex-col">
          <div className="flex items-center pl-8 text-lg font-bold">
            {activeApp?.name}
          </div>
        </div>
      </Modal>
      {import.meta.env.DEV && <MotionDebugBar />}
    </>
  );
}
