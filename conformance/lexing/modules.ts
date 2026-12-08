import { client as mail } from "vendor/mail";

export function send() {
  mail.post();
}
