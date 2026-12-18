import { MotionConfig } from "motion/react";
import { NuqsAdapter } from "nuqs/adapters/react";
import Home from "./Home";

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <NuqsAdapter>
        <Home />
      </NuqsAdapter>
    </MotionConfig>
  );
}

export default App;
