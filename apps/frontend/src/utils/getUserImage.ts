import { URLS } from "@/config";

/** Google accounts keep a full URL, uploads only a file name. */
const getUserImage = (image?: string): string =>
  !image || /^https?:\/\//.test(image) ? image || "" : `${URLS.user}/${image}`;

export default getUserImage;
