import { Router } from "express";
import { getOriginalLinkController } from "../controllers/links.controller";

const route = Router();

// Public shortlink lookup
route.get("/o/:shorten_link", getOriginalLinkController);

export default route;
