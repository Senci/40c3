import { mkdir, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const dir = resolve(".local/consumer");
await rm(dir, { recursive: true, force: true });
await mkdir(dir, { recursive: true });
async function run(command: string[], cwd = process.cwd()) {
  const child = Bun.spawn(command, {
    cwd,
    stdout: "inherit",
    stderr: "inherit",
  });
  if (await child.exited) throw new Error(command.join(" "));
}
await run(["bun", "pm", "pack", "--destination", dir]);
await writeFile(
  `${dir}/package.json`,
  JSON.stringify({
    name: "kit-consumer",
    type: "module",
    private: true,
    dependencies: {
      "@40c3/react": "file:./40c3-react-0.1.0.tgz",
      react: "19.3.1",
      "react-dom": "19.3.1",
    },
    devDependencies: {
      typescript: "6.0.2",
      "@types/react": "19.3.3",
      "@types/react-dom": "19.3.0",
      "@types/bun": "1.4.5",
    },
  }),
);
await writeFile(
  `${dir}/consumer.tsx`,
  `import {Button,IconButton,FormControl,Panel,Badge,Tabs,Icon,Artwork,Banner,Pattern,Citizen,Stepper,Swatches,Toggle,ChipGroup,Lightbox,Toolbar,Kbd,ZoomPan,CornerLink,artwork,citizenParts,defaultCitizen,type AssetName,type ButtonProps,type CitizenSpec} from '@40c3/react';
import {renderToStaticMarkup} from 'react-dom/server';
import {existsSync} from 'node:fs';
const asset:AssetName='Assets/Citizens/bip.svg';
const props:ButtonProps={variant:'outline'};
const spec:CitizenSpec={...defaultCitizen,head:'Head/Head_Skull'};
// @ts-expect-error unknown citizen parts must be rejected
const invalidPart:CitizenSpec={...defaultCitizen,head:'Head/Not_A_Head'};
void invalidPart;
// @ts-expect-error unknown icon must be rejected
const invalidIcon=<Icon name="not-an-icon"/>;
// @ts-expect-error external image URLs are not accepted as official asset IDs
const invalidAsset=<Artwork asset="https://example.invalid/art.svg" alt="Invalid"/>;
void invalidIcon;void invalidAsset;
const tree=<Panel><Button {...props}>Hello</Button><IconButton icon="copy" label="Copy"/><FormControl label="Name"/><Badge>OK</Badge><Tabs label="Demo" items={[{id:'one',label:'One',content:'Panel'}]}/><Icon name="sun" label="Sun"/><Artwork asset={asset} alt="bip"/><Banner alt="Announcement"/><Pattern>Decorative</Pattern><Citizen spec={spec} alt="Citizen"/><Stepper label="Head" options={[{value:'a',label:'A'}]} value="a" onChange={()=>{}}/><Swatches label="Skin" value="#75b54b" onChange={()=>{}}/><Toggle label="Animate" checked={false} onChange={()=>{}}/><ChipGroup label="Deco" options={[]} value={[]} onChange={()=>{}}/><CornerLink href="/src" label="Source"/><Toolbar label="Tools"><Kbd>q</Kbd></Toolbar><ZoomPan src="/a.png" alt="A"/><Lightbox items={[{src:'/a.png',alt:'A'}]} index={null} onIndexChange={()=>{}}/></Panel>;
const html=renderToStaticMarkup(tree);if(!html.includes('Hello') || !html.includes('aria-label="Copy"') || !html.includes('role="switch"') || !html.includes('role="toolbar"')) throw new Error('Consumer render failed');
for(const url of [...Object.values(artwork),...Object.values(citizenParts)]) if(!existsSync(new URL(url))) throw new Error('Missing asset: '+url);
console.log('PASS: packed consumer render, all asset URLs, typed public API');
`,
);
await writeFile(
  `${dir}/tsconfig.json`,
  JSON.stringify({
    compilerOptions: {
      strict: true,
      noUncheckedIndexedAccess: true,
      exactOptionalPropertyTypes: true,
      skipLibCheck: false,
      module: "ESNext",
      moduleResolution: "Bundler",
      jsx: "react-jsx",
      target: "ES2022",
      types: ["bun"],
    },
    include: ["consumer.tsx"],
  }),
);
await run(["bun", "install"], dir);
await run(["bun", "consumer.tsx"], dir);
await run(["bunx", "tsc", "--noEmit"], dir);
