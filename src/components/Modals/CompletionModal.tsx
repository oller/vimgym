import { motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { usePlayerDashboard } from "../../hooks/api";
import { getUserId } from "../../lib/analytics";
import { useGameStore } from "../../store/useGameStore";
import { cn } from "../../utils/cn";
import { Modal } from "./Modal";

type CompletionModalProps = {
  onNext: () => void;
  hasNextLevel: boolean;
  onClose?: () => void;
};

const CONFETTI_COLORS = [
  "bg-yellow-600",
  "bg-yellow-500",
  "bg-yellow-400",
  "bg-yellow-300",
] as const;

const createConfettiParticles = () =>
  Array.from({ length: 40 }, (_, i) => ({
    id: i,
    x: (Math.random() - 0.5) * 320,
    y: (Math.random() - 0.5) * 320,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  }));

export const CompletionModal = ({
  onNext,
  hasNextLevel,
  onClose,
}: CompletionModalProps) => {
  const [history] = useState(() => useGameStore.getState().history);
  const [currentLevel] = useState(() => useGameStore.getState().currentLevel);
  const [showConfetti, setShowConfetti] = useState(true);
  const [confettiParticles] = useState(createConfettiParticles);
  const titleId = useId();
  const nextButtonRef = useRef<HTMLButtonElement>(null);

  const userId = getUserId();
  const { data: dashboard = {} } = usePlayerDashboard(userId);
  const levelStats = dashboard[currentLevel];
  const bestScore = levelStats?.user?.best;
  const [initialBest, setInitialBest] = useState<number | null | undefined>(
    () => levelStats?.user?.best,
  );
  if (initialBest === undefined && bestScore !== undefined) {
    setInitialBest(bestScore);
  }
  const isNewBest =
    initialBest != null && history.length > 0 && history.length < initialBest;

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    nextButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && hasNextLevel) {
        e.preventDefault();
        e.stopPropagation();
        onNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [hasNextLevel, onNext]);

  return (
    <Modal
      ariaLabelledBy={titleId}
      className="border-tokyo-night-turquoise max-w-sm text-center"
      onClose={!hasNextLevel ? onClose : undefined}
      showCloseButton={!hasNextLevel && Boolean(onClose)}
    >
      <motion.h2
        animate={{ y: 0, opacity: 1 }}
        className="text-3xl mb-2 font-roboto-mono text-tokyo-night-turquoise"
        data-testid="level-complete"
        id={titleId}
        initial={{ y: -20, opacity: 0 }}
        transition={{ delay: 0.1 }}
      >
        Level Complete
      </motion.h2>

      <motion.div
        animate={{ opacity: 1 }}
        className="space-y-4"
        initial={{ opacity: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="py-4">
          <div className="text-gray-400 text-sm">Keystrokes</div>
          <output
            aria-label="keystrokes"
            className="text-4xl font-roboto-mono text-tokyo-night-turquoise flex flex-col gap-2"
          >
            {history.length}
            {isNewBest && (
              <span className="text-xs bg-yellow-500/20 text-yellow-500 px-2 py-1 rounded border border-yellow-500/50 motion-safe:animate-pulse">
                NEW BEST!
              </span>
            )}
          </output>
        </div>

        {hasNextLevel ? (
          <div className="space-y-2">
            <button
              className="w-full cursor-pointer bg-tokyo-night-turquoise/20 hover:bg-tokyo-night-turquoise/30 text-white py-3 px-6 transition-colors font-roboto-mono"
              onClick={onNext}
              ref={nextButtonRef}
              type="button"
            >
              Next Level
            </button>
            <p className="text-xs text-gray-500">
              Press{" "}
              <kbd className="px-1 bg-gray-800 rounded text-gray-300">
                Enter
              </kbd>{" "}
              to continue
            </p>
          </div>
        ) : (
          <div className="text-yellow-400 font-normal">
            🎉 All levels completed!
          </div>
        )}
      </motion.div>

      {/* Simple CSS Confetti (simulated with dots) */}
      {showConfetti && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none overflow-hidden"
        >
          {confettiParticles.map((particle) => (
            <motion.div
              animate={{
                x: particle.x,
                y: particle.y,
                scale: [0, 1, 0],
                opacity: [1, 1, 0],
              }}
              className={cn(
                "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 size-1.5 rounded-full",
                particle.color,
              )}
              initial={{
                x: 0,
                y: 0,
                scale: 0,
              }}
              key={particle.id}
              transition={{
                duration: 1,
                ease: "easeOut",
              }}
            />
          ))}
        </div>
      )}
    </Modal>
  );
};
