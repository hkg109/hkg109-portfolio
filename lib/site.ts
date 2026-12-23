import content from "../content/portfolio.json";
import { schema } from "./model";
export const site = schema.parse(content);
