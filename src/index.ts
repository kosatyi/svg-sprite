import fs from "node:fs/promises";
import { parse } from "node:path";
import { XMLParser } from "fast-xml-parser";
import XMLBuilder from "fast-xml-builder";

import {
  Plugin,
  SvgSpriteRenameCallback,
  SvgSpriteConfig,
  XmlElementArray,
  XmlTagNode,
  XmlTextNode,
} from "./types.js";

import {
  toArray,
  wrapUMD,
  textProp,
  xmlProp,
  attrProp,
  svgNamespace,
} from "./utils.js";

const xmlOptions = {
  ignoreAttributes: false,
  attributeNamePrefix: "",
  preserveOrder: true,
  ignoreDeclaration: true,
  suppressEmptyNode: true,
  format: false,
};

const xmlParser = new XMLParser(xmlOptions);
const xmlBuilder = new XMLBuilder(xmlOptions);

const buildSvgSprite = (defs: XmlTagNode[]) => {
  return xmlBuilder.build([
    {
      [xmlProp]: [],
      [attrProp]: {
        version: "1.0",
        encoding: "UTF-8",
      },
    },
    {
      [attrProp]: {
        xmlns: svgNamespace,
      },
      svg: [
        {
          defs: defs,
        },
      ],
    },
  ]);
};

const parseXmlObject = (node: XmlTagNode | XmlTextNode) => {
  const { [attrProp]: attrs = {}, ...props } = node as XmlTagNode;
  const [tag] = Object.keys(props);
  const result: any[] = [];
  const content = props[tag];
  if (tag === textProp) {
    result.push(content);
  } else {
    if (tag === "svg") {
      delete attrs.xmlns;
    }
    delete attrs.class;
    result.push(tag);
    result.push(attrs);
    if (Array.isArray(content)) {
      const children = content.map(parseXmlObject);
      if (children.length) {
        result.push(children);
      }
    }
  }
  return result as XmlElementArray;
};

class SvgSprite {
  private readonly source: string[];
  private readonly target: string[];
  private readonly json: string[];
  private readonly javascript: string[];
  private readonly rename: SvgSpriteRenameCallback;
  private readonly result: Map<string, XmlTagNode[]>;
  private readonly namespace: string;
  constructor({
    source,
    target,
    json,
    javascript,
    rename,
    namespace,
  }: SvgSpriteConfig) {
    this.source = toArray(source);
    this.target = toArray(target);
    this.json = toArray(json);
    this.javascript = toArray(javascript);
    this.namespace = namespace || "svgSprite";
    this.rename = rename as SvgSpriteRenameCallback;
    this.result = new Map<string, XmlTagNode[]>();
  }
  async bundle() {
    this.result.clear();
    for await (let item of fs.glob(this.source)) {
      const content = await fs.readFile(item);
      const info = parse(item);
      const name = this.rename ? this.rename(info) : info.name;
      this.result.set(name, xmlParser.parse(content));
    }
  }
  async write(path: string, output: string) {
    await fs.mkdir(parse(path).dir, { recursive: true });
    await fs.writeFile(path, output);
  }
  async output() {
    const list: any[] = Array.from(this.result);
    if (this.target.length) {
      const defs: XmlTagNode[] = list.map(([id, g]) => {
        return { [attrProp]: { id }, g };
      });
      const output = buildSvgSprite(defs);
      for (let path of this.target) {
        await this.write(path, output);
      }
    }
    if (this.javascript.length) {
      const result = list.map(([id, [node]]) => [id, parseXmlObject(node)]);
      const output = wrapUMD(this.namespace, Object.fromEntries(result));
      for (let path of this.javascript) {
        await this.write(path, output);
      }
    }
    if (this.json.length) {
      const result = list.map(([id, nodes]) => [id, xmlBuilder.build(nodes)]);
      const output = JSON.stringify(Object.fromEntries(result));
      for (let path of this.json) {
        await this.write(path, output);
      }
    }
  }
}

export const svgSprite = async (config: SvgSpriteConfig) => {
  const sprite = new SvgSprite(config);
  await sprite.bundle();
  await sprite.output();
};

export const svgRollupSprite = (config: SvgSpriteConfig): Plugin => {
  const sprite = new SvgSprite(config);
  return {
    name: "svg-sprite",
    async buildStart() {
      await sprite.bundle();
    },
    async buildEnd() {
      await sprite.output();
    },
  };
};
