import {
  XmlElementArray,
  XmlElementTag,
  XmlElementString,
  SvgSpriteFactory,
} from "./types.js";
import { svgNamespace, xlinkNamespace } from "./utils.js";

export const svgElement = (element: XmlElementArray) => {
  if (element.length === 1) {
    const [content] = element as XmlElementString;
    return document.createTextNode(content);
  }
  const [tag, attrs, children] = element as XmlElementTag;
  const node = document.createElementNS(svgNamespace, tag);
  if (tag === "svg") node.setAttribute("xmlns", svgNamespace);
  for (const [name, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (name.startsWith("xlink:")) {
      node.setAttributeNS(xlinkNamespace, name, String(value));
    } else {
      node.setAttribute(name, String(value));
    }
  }
  if (children && Array.isArray(children))
    node.append(...children.map(svgElement));
  return node;
};

const createStyleSheet = (text: any, ...props: any[]) => {
  const styleSheet = new CSSStyleSheet();
  styleSheet.replaceSync(
    Array.isArray(text)
      ? Array.from(text).reduce((css, chunk, i) => css + chunk + props[i], "")
      : text,
  );
  return styleSheet;
};

const sharedStyles = createStyleSheet(`
  svg {
    color: var(--svg-color, currentColor);
    width: var(--svg-width, 1.5rem);
    height: var(--svg-height, 1.5rem);
    opacity: var(--svg-opacity, 1);
  }
`);

export class SvgElement extends HTMLElement {
  static observedAttributes = ["name", "list", "active"];
  static svgMap: SvgSpriteFactory = (name: string) => ["svg", {}];
  declare ["constructor"]: typeof SvgElement;
  props: Record<string, any> = {};
  renderReady: boolean;
  constructor() {
    super();
    this.renderReady = false;
    this.attachShadow({ mode: "open" });
  }
  static define(name: string, namespace: string) {
    customElements.define(name, this);
    const { [namespace]: iconset } = window;
    if (typeof iconset === "function") {
      this.svgMap = iconset as SvgSpriteFactory;
    }
  }
  connectedCallback() {
    this.renderReady = true;
    this.setupProps();
    this.change();
    this.render();
  }
  attributeChangedCallback(name: string, oldValue: any, newValue: any) {
    this.setupProps();
    this.change();
    if (this.renderReady) this.render();
  }
  setupProps() {
    this.props = Array.from(this.attributes).reduce<Record<string, any>>(
      (attrs, { name, value }) => {
        attrs[name] = value;
        return attrs;
      },
      {},
    );
  }
  change() {
    this.setupProps();
  }
  sprite(name: string) {
    const icon = this.constructor.svgMap(name);
    if (icon) return svgElement(icon);
    return svgElement(["svg", {}]);
  }
  render() {
    const { name, list, active = 0 } = this.props;
    if (!this.shadowRoot) return;
    this.shadowRoot.innerHTML = "";
    this.shadowRoot.adoptedStyleSheets = [sharedStyles];
    if (list) {
      this.shadowRoot.appendChild(this.sprite(list.split(",").at(active)));
    } else {
      this.shadowRoot.appendChild(this.sprite(name));
    }
  }
}
