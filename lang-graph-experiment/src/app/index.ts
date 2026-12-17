import { exit } from "node:process";
import { main as main0 } from "./v0/index.js";
import { main as main1 } from "./v1/index.js";
import { main as main2 } from "./v2/index.js";
import { main as main3 } from "./v3/index.js";
import { main as main4 } from "./v4/index.js";
import { main as main5 } from "./v5/index.js";
import { main as main6 } from "./v6/index.js";

if (process.argv.length != 3) {
    console.error("Usage: pnpm run dev [v0|v1|...]");
    exit(1);
}

// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
const version = process.argv[2]!;

switch (version) {
    case "v0":
        await main0();
        break;
    case "v1":
        await main1();
        break;
    case "v2":
        await main2();
        break;
    case "v3":
        await main3();
        break;
    case "v4":
        await main4();
        break;
    case "v5":
        await main5();
        break;
    case "v6":
        await main6();
        break;
    default:
        console.error(`Invalid version: ${version}`);
        break;
}

exit(0);
