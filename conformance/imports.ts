import * as json from "json";
import { verify as check } from "./app/emails";

export function send(address) {
  return check(json.stringify(address));
}
