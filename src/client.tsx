import { hydrateRoot } from "react-dom/client"
import { App } from "./App"
import type { Page } from "./data"
import "./style.css"
hydrateRoot(document.getElementById("root")!, <App page={document.body.dataset.page as Page} />)
