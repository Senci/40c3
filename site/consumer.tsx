import { createRoot } from "react-dom/client";
import {
  Button,
  IconButton,
  FormControl,
  Panel,
  Badge,
  Tabs,
  Artwork,
  Banner,
  Pattern,
} from "@40c3/react";
import "@40c3/react/styles.css";
createRoot(document.getElementById("root")!).render(
  <main className="c40" style={{ padding: 24 }}>
    <h1>Built package consumer</h1>
    <Panel>
      <h2>Independent import surface</h2>
      <Button>Consumer button</Button>
      <IconButton label="Copy consumer" icon="copy" />
      <FormControl label="Consumer name" />
      <Badge>Local</Badge>
      <Tabs
        label="Consumer tabs"
        items={[
          { id: "one", label: "First", content: "One" },
          { id: "two", label: "Second", content: "Two" },
        ]}
      />
      <Artwork asset="Assets/Citizens/bip.svg" alt="Consumer bip" width={200} />
      <Banner alt="Congress banner" />
      <Pattern>
        <p>Decorative pattern</p>
      </Pattern>
    </Panel>
  </main>,
);
