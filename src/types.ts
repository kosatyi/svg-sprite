import { attrProp, textProp } from "./utils.js";

export type { Plugin } from "rollup";

export type XmlTextNode = {
  [textProp]: string;
};

export type XmlChildNode = XmlTagNode | XmlTextNode;

export type XmlTagNode = {
  [attrProp]?: Record<string, string>;
} & {
  [tagName: string]: XmlChildNode[] | Record<string, string> | undefined;
};

export type XmlElementTag = [
  tag: string,
  attrs: Record<string, any>,
  content?: XmlElementArray[],
];

export type XmlElementString = [string];

export type XmlElementArray = XmlElementString | XmlElementTag;

export interface FileParseInfo {
  name: string;
  dir: string;
}

export interface SvgSpriteRenameCallback {
  (info: FileParseInfo): string;
}

export interface SvgSpriteConfig {
  source: string[] | string;
  target: string[] | string;
  json?: string[] | string;
  javascript?: string[] | string;
  rename?: SvgSpriteRenameCallback;
  namespace?: string;
}

export type SvgSpriteFactory = (name: string) => XmlElementTag | undefined;

declare global {
  interface Window {
    [key: string]: unknown;
  }
}
