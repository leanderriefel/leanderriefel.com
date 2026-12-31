import { hydrateRoot } from "react-dom/client"
import { Home } from "./home"
import "./home.css"

hydrateRoot(document.getElementById("app")!, <Home />)
