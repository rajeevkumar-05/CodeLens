#!/usr/bin/env node
import{createRequire}from'node:module';const require=createRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf, __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require < "u" ? require : typeof Proxy < "u" ? new Proxy(x, {
  get: (a, b) => (typeof require < "u" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require < "u") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __commonJS = (cb, mod) => function() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from == "object" || typeof from == "function")
    for (let key of __getOwnPropNames(from))
      !__hasOwnProp.call(to, key) && key !== except && __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: !0 }) : target,
  mod
));

// node_modules/yaml/dist/nodes/identity.js
var require_identity = __commonJS({
  "node_modules/yaml/dist/nodes/identity.js"(exports) {
    "use strict";
    var ALIAS = /* @__PURE__ */ Symbol.for("yaml.alias"), DOC = /* @__PURE__ */ Symbol.for("yaml.document"), MAP = /* @__PURE__ */ Symbol.for("yaml.map"), PAIR = /* @__PURE__ */ Symbol.for("yaml.pair"), SCALAR = /* @__PURE__ */ Symbol.for("yaml.scalar"), SEQ = /* @__PURE__ */ Symbol.for("yaml.seq"), NODE_TYPE = /* @__PURE__ */ Symbol.for("yaml.node.type"), isAlias = (node) => !!node && typeof node == "object" && node[NODE_TYPE] === ALIAS, isDocument = (node) => !!node && typeof node == "object" && node[NODE_TYPE] === DOC, isMap2 = (node) => !!node && typeof node == "object" && node[NODE_TYPE] === MAP, isPair = (node) => !!node && typeof node == "object" && node[NODE_TYPE] === PAIR, isScalar2 = (node) => !!node && typeof node == "object" && node[NODE_TYPE] === SCALAR, isSeq2 = (node) => !!node && typeof node == "object" && node[NODE_TYPE] === SEQ;
    function isCollection(node) {
      if (node && typeof node == "object")
        switch (node[NODE_TYPE]) {
          case MAP:
          case SEQ:
            return !0;
        }
      return !1;
    }
    function isNode(node) {
      if (node && typeof node == "object")
        switch (node[NODE_TYPE]) {
          case ALIAS:
          case MAP:
          case SCALAR:
          case SEQ:
            return !0;
        }
      return !1;
    }
    var hasAnchor = (node) => (isScalar2(node) || isCollection(node)) && !!node.anchor;
    exports.ALIAS = ALIAS;
    exports.DOC = DOC;
    exports.MAP = MAP;
    exports.NODE_TYPE = NODE_TYPE;
    exports.PAIR = PAIR;
    exports.SCALAR = SCALAR;
    exports.SEQ = SEQ;
    exports.hasAnchor = hasAnchor;
    exports.isAlias = isAlias;
    exports.isCollection = isCollection;
    exports.isDocument = isDocument;
    exports.isMap = isMap2;
    exports.isNode = isNode;
    exports.isPair = isPair;
    exports.isScalar = isScalar2;
    exports.isSeq = isSeq2;
  }
});

// node_modules/yaml/dist/visit.js
var require_visit = __commonJS({
  "node_modules/yaml/dist/visit.js"(exports) {
    "use strict";
    var identity = require_identity(), BREAK = /* @__PURE__ */ Symbol("break visit"), SKIP2 = /* @__PURE__ */ Symbol("skip children"), REMOVE = /* @__PURE__ */ Symbol("remove node");
    function visit(node, visitor) {
      let visitor_ = initVisitor(visitor);
      identity.isDocument(node) ? visit_(null, node.contents, visitor_, Object.freeze([node])) === REMOVE && (node.contents = null) : visit_(null, node, visitor_, Object.freeze([]));
    }
    visit.BREAK = BREAK;
    visit.SKIP = SKIP2;
    visit.REMOVE = REMOVE;
    function visit_(key, node, visitor, path) {
      let ctrl = callVisitor(key, node, visitor, path);
      if (identity.isNode(ctrl) || identity.isPair(ctrl))
        return replaceNode(key, path, ctrl), visit_(key, ctrl, visitor, path);
      if (typeof ctrl != "symbol") {
        if (identity.isCollection(node)) {
          path = Object.freeze(path.concat(node));
          for (let i = 0; i < node.items.length; ++i) {
            let ci = visit_(i, node.items[i], visitor, path);
            if (typeof ci == "number")
              i = ci - 1;
            else {
              if (ci === BREAK)
                return BREAK;
              ci === REMOVE && (node.items.splice(i, 1), i -= 1);
            }
          }
        } else if (identity.isPair(node)) {
          path = Object.freeze(path.concat(node));
          let ck = visit_("key", node.key, visitor, path);
          if (ck === BREAK)
            return BREAK;
          ck === REMOVE && (node.key = null);
          let cv = visit_("value", node.value, visitor, path);
          if (cv === BREAK)
            return BREAK;
          cv === REMOVE && (node.value = null);
        }
      }
      return ctrl;
    }
    async function visitAsync(node, visitor) {
      let visitor_ = initVisitor(visitor);
      identity.isDocument(node) ? await visitAsync_(null, node.contents, visitor_, Object.freeze([node])) === REMOVE && (node.contents = null) : await visitAsync_(null, node, visitor_, Object.freeze([]));
    }
    visitAsync.BREAK = BREAK;
    visitAsync.SKIP = SKIP2;
    visitAsync.REMOVE = REMOVE;
    async function visitAsync_(key, node, visitor, path) {
      let ctrl = await callVisitor(key, node, visitor, path);
      if (identity.isNode(ctrl) || identity.isPair(ctrl))
        return replaceNode(key, path, ctrl), visitAsync_(key, ctrl, visitor, path);
      if (typeof ctrl != "symbol") {
        if (identity.isCollection(node)) {
          path = Object.freeze(path.concat(node));
          for (let i = 0; i < node.items.length; ++i) {
            let ci = await visitAsync_(i, node.items[i], visitor, path);
            if (typeof ci == "number")
              i = ci - 1;
            else {
              if (ci === BREAK)
                return BREAK;
              ci === REMOVE && (node.items.splice(i, 1), i -= 1);
            }
          }
        } else if (identity.isPair(node)) {
          path = Object.freeze(path.concat(node));
          let ck = await visitAsync_("key", node.key, visitor, path);
          if (ck === BREAK)
            return BREAK;
          ck === REMOVE && (node.key = null);
          let cv = await visitAsync_("value", node.value, visitor, path);
          if (cv === BREAK)
            return BREAK;
          cv === REMOVE && (node.value = null);
        }
      }
      return ctrl;
    }
    function initVisitor(visitor) {
      return typeof visitor == "object" && (visitor.Collection || visitor.Node || visitor.Value) ? Object.assign({
        Alias: visitor.Node,
        Map: visitor.Node,
        Scalar: visitor.Node,
        Seq: visitor.Node
      }, visitor.Value && {
        Map: visitor.Value,
        Scalar: visitor.Value,
        Seq: visitor.Value
      }, visitor.Collection && {
        Map: visitor.Collection,
        Seq: visitor.Collection
      }, visitor) : visitor;
    }
    function callVisitor(key, node, visitor, path) {
      if (typeof visitor == "function")
        return visitor(key, node, path);
      if (identity.isMap(node))
        return visitor.Map?.(key, node, path);
      if (identity.isSeq(node))
        return visitor.Seq?.(key, node, path);
      if (identity.isPair(node))
        return visitor.Pair?.(key, node, path);
      if (identity.isScalar(node))
        return visitor.Scalar?.(key, node, path);
      if (identity.isAlias(node))
        return visitor.Alias?.(key, node, path);
    }
    function replaceNode(key, path, node) {
      let parent = path[path.length - 1];
      if (identity.isCollection(parent))
        parent.items[key] = node;
      else if (identity.isPair(parent))
        key === "key" ? parent.key = node : parent.value = node;
      else if (identity.isDocument(parent))
        parent.contents = node;
      else {
        let pt = identity.isAlias(parent) ? "alias" : "scalar";
        throw new Error(`Cannot replace node with ${pt} parent`);
      }
    }
    exports.visit = visit;
    exports.visitAsync = visitAsync;
  }
});

// node_modules/yaml/dist/doc/directives.js
var require_directives = __commonJS({
  "node_modules/yaml/dist/doc/directives.js"(exports) {
    "use strict";
    var identity = require_identity(), visit = require_visit(), escapeChars = {
      "!": "%21",
      ",": "%2C",
      "[": "%5B",
      "]": "%5D",
      "{": "%7B",
      "}": "%7D"
    }, escapeTagName = (tn) => tn.replace(/[!,[\]{}]/g, (ch) => escapeChars[ch]), Directives = class _Directives {
      constructor(yaml, tags) {
        this.docStart = null, this.docEnd = !1, this.yaml = Object.assign({}, _Directives.defaultYaml, yaml), this.tags = Object.assign({}, _Directives.defaultTags, tags);
      }
      clone() {
        let copy = new _Directives(this.yaml, this.tags);
        return copy.docStart = this.docStart, copy;
      }
      /**
       * During parsing, get a Directives instance for the current document and
       * update the stream state according to the current version's spec.
       */
      atDocument() {
        let res = new _Directives(this.yaml, this.tags);
        switch (this.yaml.version) {
          case "1.1":
            this.atNextDocument = !0;
            break;
          case "1.2":
            this.atNextDocument = !1, this.yaml = {
              explicit: _Directives.defaultYaml.explicit,
              version: "1.2"
            }, this.tags = Object.assign({}, _Directives.defaultTags);
            break;
        }
        return res;
      }
      /**
       * @param onError - May be called even if the action was successful
       * @returns `true` on success
       */
      add(line, onError) {
        this.atNextDocument && (this.yaml = { explicit: _Directives.defaultYaml.explicit, version: "1.1" }, this.tags = Object.assign({}, _Directives.defaultTags), this.atNextDocument = !1);
        let parts = line.trim().split(/[ \t]+/), name = parts.shift();
        switch (name) {
          case "%TAG": {
            if (parts.length !== 2 && (onError(0, "%TAG directive should contain exactly two parts"), parts.length < 2))
              return !1;
            let [handle, prefix2] = parts;
            return this.tags[handle] = prefix2, !0;
          }
          case "%YAML": {
            if (this.yaml.explicit = !0, parts.length !== 1)
              return onError(0, "%YAML directive should contain exactly one part"), !1;
            let [version] = parts;
            if (version === "1.1" || version === "1.2")
              return this.yaml.version = version, !0;
            {
              let isValid = /^\d+\.\d+$/.test(version);
              return onError(6, `Unsupported YAML version ${version}`, isValid), !1;
            }
          }
          default:
            return onError(0, `Unknown directive ${name}`, !0), !1;
        }
      }
      /**
       * Resolves a tag, matching handles to those defined in %TAG directives.
       *
       * @returns Resolved tag, which may also be the non-specific tag `'!'` or a
       *   `'!local'` tag, or `null` if unresolvable.
       */
      tagName(source, onError) {
        if (source === "!")
          return "!";
        if (source[0] !== "!")
          return onError(`Not a valid tag: ${source}`), null;
        if (source[1] === "<") {
          let verbatim = source.slice(2, -1);
          return verbatim === "!" || verbatim === "!!" ? (onError(`Verbatim tags aren't resolved, so ${source} is invalid.`), null) : (source[source.length - 1] !== ">" && onError("Verbatim tags must end with a >"), verbatim);
        }
        let [, handle, suffix] = source.match(/^(.*!)([^!]*)$/s);
        suffix || onError(`The ${source} tag has no suffix`);
        let prefix2 = this.tags[handle];
        if (prefix2)
          try {
            return prefix2 + decodeURIComponent(suffix);
          } catch (error) {
            return onError(String(error)), null;
          }
        return handle === "!" ? source : (onError(`Could not resolve tag: ${source}`), null);
      }
      /**
       * Given a fully resolved tag, returns its printable string form,
       * taking into account current tag prefixes and defaults.
       */
      tagString(tag) {
        for (let [handle, prefix2] of Object.entries(this.tags))
          if (tag.startsWith(prefix2))
            return handle + escapeTagName(tag.substring(prefix2.length));
        return tag[0] === "!" ? tag : `!<${tag}>`;
      }
      toString(doc) {
        let lines = this.yaml.explicit ? [`%YAML ${this.yaml.version || "1.2"}`] : [], tagEntries = Object.entries(this.tags), tagNames;
        if (doc && tagEntries.length > 0 && identity.isNode(doc.contents)) {
          let tags = {};
          visit.visit(doc.contents, (_key, node) => {
            identity.isNode(node) && node.tag && (tags[node.tag] = !0);
          }), tagNames = Object.keys(tags);
        } else
          tagNames = [];
        for (let [handle, prefix2] of tagEntries)
          handle === "!!" && prefix2 === "tag:yaml.org,2002:" || (!doc || tagNames.some((tn) => tn.startsWith(prefix2))) && lines.push(`%TAG ${handle} ${prefix2}`);
        return lines.join(`
`);
      }
    };
    Directives.defaultYaml = { explicit: !1, version: "1.2" };
    Directives.defaultTags = { "!!": "tag:yaml.org,2002:" };
    exports.Directives = Directives;
  }
});

// node_modules/yaml/dist/doc/anchors.js
var require_anchors = __commonJS({
  "node_modules/yaml/dist/doc/anchors.js"(exports) {
    "use strict";
    var identity = require_identity(), visit = require_visit();
    function anchorIsValid(anchor) {
      if (/[\x00-\x19\s,[\]{}]/.test(anchor)) {
        let msg = `Anchor must not contain whitespace or control characters: ${JSON.stringify(anchor)}`;
        throw new Error(msg);
      }
      return !0;
    }
    function anchorNames(root) {
      let anchors = /* @__PURE__ */ new Set();
      return visit.visit(root, {
        Value(_key, node) {
          node.anchor && anchors.add(node.anchor);
        }
      }), anchors;
    }
    function findNewAnchor(prefix2, exclude) {
      for (let i = 1; ; ++i) {
        let name = `${prefix2}${i}`;
        if (!exclude.has(name))
          return name;
      }
    }
    function createNodeAnchors(doc, prefix2) {
      let aliasObjects = [], sourceObjects = /* @__PURE__ */ new Map(), prevAnchors = null;
      return {
        onAnchor: (source) => {
          aliasObjects.push(source), prevAnchors ?? (prevAnchors = anchorNames(doc));
          let anchor = findNewAnchor(prefix2, prevAnchors);
          return prevAnchors.add(anchor), anchor;
        },
        /**
         * With circular references, the source node is only resolved after all
         * of its child nodes are. This is why anchors are set only after all of
         * the nodes have been created.
         */
        setAnchors: () => {
          for (let source of aliasObjects) {
            let ref = sourceObjects.get(source);
            if (typeof ref == "object" && ref.anchor && (identity.isScalar(ref.node) || identity.isCollection(ref.node)))
              ref.node.anchor = ref.anchor;
            else {
              let error = new Error("Failed to resolve repeated object (this should not happen)");
              throw error.source = source, error;
            }
          }
        },
        sourceObjects
      };
    }
    exports.anchorIsValid = anchorIsValid;
    exports.anchorNames = anchorNames;
    exports.createNodeAnchors = createNodeAnchors;
    exports.findNewAnchor = findNewAnchor;
  }
});

// node_modules/yaml/dist/doc/applyReviver.js
var require_applyReviver = __commonJS({
  "node_modules/yaml/dist/doc/applyReviver.js"(exports) {
    "use strict";
    function applyReviver(reviver, obj, key, val) {
      if (val && typeof val == "object")
        if (Array.isArray(val))
          for (let i = 0, len = val.length; i < len; ++i) {
            let v0 = val[i], v1 = applyReviver(reviver, val, String(i), v0);
            v1 === void 0 ? delete val[i] : v1 !== v0 && (val[i] = v1);
          }
        else if (val instanceof Map)
          for (let k of Array.from(val.keys())) {
            let v0 = val.get(k), v1 = applyReviver(reviver, val, k, v0);
            v1 === void 0 ? val.delete(k) : v1 !== v0 && val.set(k, v1);
          }
        else if (val instanceof Set)
          for (let v0 of Array.from(val)) {
            let v1 = applyReviver(reviver, val, v0, v0);
            v1 === void 0 ? val.delete(v0) : v1 !== v0 && (val.delete(v0), val.add(v1));
          }
        else
          for (let [k, v0] of Object.entries(val)) {
            let v1 = applyReviver(reviver, val, k, v0);
            v1 === void 0 ? delete val[k] : v1 !== v0 && (val[k] = v1);
          }
      return reviver.call(obj, key, val);
    }
    exports.applyReviver = applyReviver;
  }
});

// node_modules/yaml/dist/nodes/toJS.js
var require_toJS = __commonJS({
  "node_modules/yaml/dist/nodes/toJS.js"(exports) {
    "use strict";
    var identity = require_identity();
    function toJS(value, arg, ctx) {
      if (Array.isArray(value))
        return value.map((v, i) => toJS(v, String(i), ctx));
      if (value && typeof value.toJSON == "function") {
        if (!ctx || !identity.hasAnchor(value))
          return value.toJSON(arg, ctx);
        let data = { aliasCount: 0, count: 1, res: void 0 };
        ctx.anchors.set(value, data), ctx.onCreate = (res2) => {
          data.res = res2, delete ctx.onCreate;
        };
        let res = value.toJSON(arg, ctx);
        return ctx.onCreate && ctx.onCreate(res), res;
      }
      return typeof value == "bigint" && !ctx?.keep ? Number(value) : value;
    }
    exports.toJS = toJS;
  }
});

// node_modules/yaml/dist/nodes/Node.js
var require_Node = __commonJS({
  "node_modules/yaml/dist/nodes/Node.js"(exports) {
    "use strict";
    var applyReviver = require_applyReviver(), identity = require_identity(), toJS = require_toJS(), NodeBase = class {
      constructor(type) {
        Object.defineProperty(this, identity.NODE_TYPE, { value: type });
      }
      /** Create a copy of this node.  */
      clone() {
        let copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
        return this.range && (copy.range = this.range.slice()), copy;
      }
      /** A plain JavaScript representation of this node. */
      toJS(doc, { mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
        if (!identity.isDocument(doc))
          throw new TypeError("A document argument is required");
        let ctx = {
          anchors: /* @__PURE__ */ new Map(),
          doc,
          keep: !0,
          mapAsMap: mapAsMap === !0,
          mapKeyWarned: !1,
          maxAliasCount: typeof maxAliasCount == "number" ? maxAliasCount : 100
        }, res = toJS.toJS(this, "", ctx);
        if (typeof onAnchor == "function")
          for (let { count, res: res2 } of ctx.anchors.values())
            onAnchor(res2, count);
        return typeof reviver == "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
      }
    };
    exports.NodeBase = NodeBase;
  }
});

// node_modules/yaml/dist/nodes/Alias.js
var require_Alias = __commonJS({
  "node_modules/yaml/dist/nodes/Alias.js"(exports) {
    "use strict";
    var anchors = require_anchors(), visit = require_visit(), identity = require_identity(), Node2 = require_Node(), toJS = require_toJS(), Alias = class extends Node2.NodeBase {
      constructor(source) {
        super(identity.ALIAS), this.source = source, Object.defineProperty(this, "tag", {
          set() {
            throw new Error("Alias nodes cannot have tags");
          }
        });
      }
      /**
       * Resolve the value of this alias within `doc`, finding the last
       * instance of the `source` anchor before this node.
       */
      resolve(doc, ctx) {
        if (ctx?.maxAliasCount === 0)
          throw new ReferenceError("Alias resolution is disabled");
        let nodes;
        ctx?.aliasResolveCache ? nodes = ctx.aliasResolveCache : (nodes = [], visit.visit(doc, {
          Node: (_key, node) => {
            (identity.isAlias(node) || identity.hasAnchor(node)) && nodes.push(node);
          }
        }), ctx && (ctx.aliasResolveCache = nodes));
        let found;
        for (let node of nodes) {
          if (node === this)
            break;
          node.anchor === this.source && (found = node);
        }
        if (found && ctx) {
          let { anchors: anchors2, doc: doc2, maxAliasCount } = ctx, data = anchors2.get(found);
          if (data || (toJS.toJS(found, null, ctx), data = anchors2.get(found)), data?.res === void 0) {
            let msg = "This should not happen: Alias anchor was not resolved?";
            throw new ReferenceError(msg);
          }
          if (maxAliasCount >= 0 && (data.count += 1, data.aliasCount === 0 && (data.aliasCount = getAliasCount(doc2, found, anchors2)), data.count * data.aliasCount > maxAliasCount)) {
            let msg = "Excessive alias count indicates a resource exhaustion attack";
            throw new ReferenceError(msg);
          }
        }
        return found;
      }
      toJSON(_arg, ctx) {
        if (!ctx)
          return { source: this.source };
        let source = this.resolve(ctx.doc, ctx);
        if (!source) {
          let msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
          throw new ReferenceError(msg);
        }
        return ctx.anchors.get(source).res;
      }
      toString(ctx, _onComment, _onChompKeep) {
        let src = `*${this.source}`;
        if (ctx) {
          if (anchors.anchorIsValid(this.source), ctx.options.verifyAliasOrder && !ctx.anchors.has(this.source)) {
            let msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
            throw new Error(msg);
          }
          if (ctx.implicitKey)
            return `${src} `;
        }
        return src;
      }
    };
    function getAliasCount(doc, node, anchors2) {
      if (identity.isAlias(node)) {
        let source = node.resolve(doc), anchor = anchors2 && source && anchors2.get(source);
        return anchor ? anchor.count * anchor.aliasCount : 0;
      } else if (identity.isCollection(node)) {
        let count = 0;
        for (let item of node.items) {
          let c = getAliasCount(doc, item, anchors2);
          c > count && (count = c);
        }
        return count;
      } else if (identity.isPair(node)) {
        let kc = getAliasCount(doc, node.key, anchors2), vc = getAliasCount(doc, node.value, anchors2);
        return Math.max(kc, vc);
      }
      return 1;
    }
    exports.Alias = Alias;
  }
});

// node_modules/yaml/dist/nodes/Scalar.js
var require_Scalar = __commonJS({
  "node_modules/yaml/dist/nodes/Scalar.js"(exports) {
    "use strict";
    var identity = require_identity(), Node2 = require_Node(), toJS = require_toJS(), isScalarValue = (value) => !value || typeof value != "function" && typeof value != "object", Scalar = class extends Node2.NodeBase {
      constructor(value) {
        super(identity.SCALAR), this.value = value;
      }
      toJSON(arg, ctx) {
        return ctx?.keep ? this.value : toJS.toJS(this.value, arg, ctx);
      }
      toString() {
        return String(this.value);
      }
    };
    Scalar.BLOCK_FOLDED = "BLOCK_FOLDED";
    Scalar.BLOCK_LITERAL = "BLOCK_LITERAL";
    Scalar.PLAIN = "PLAIN";
    Scalar.QUOTE_DOUBLE = "QUOTE_DOUBLE";
    Scalar.QUOTE_SINGLE = "QUOTE_SINGLE";
    exports.Scalar = Scalar;
    exports.isScalarValue = isScalarValue;
  }
});

// node_modules/yaml/dist/doc/createNode.js
var require_createNode = __commonJS({
  "node_modules/yaml/dist/doc/createNode.js"(exports) {
    "use strict";
    var Alias = require_Alias(), identity = require_identity(), Scalar = require_Scalar(), defaultTagPrefix = "tag:yaml.org,2002:";
    function findTagObject(value, tagName, tags) {
      if (tagName) {
        let match = tags.filter((t) => t.tag === tagName), tagObj = match.find((t) => !t.format) ?? match[0];
        if (!tagObj)
          throw new Error(`Tag ${tagName} not found`);
        return tagObj;
      }
      return tags.find((t) => t.identify?.(value) && !t.format);
    }
    function createNode(value, tagName, ctx) {
      if (identity.isDocument(value) && (value = value.contents), identity.isNode(value))
        return value;
      if (identity.isPair(value)) {
        let map = ctx.schema[identity.MAP].createNode?.(ctx.schema, null, ctx);
        return map.items.push(value), map;
      }
      (value instanceof String || value instanceof Number || value instanceof Boolean || typeof BigInt < "u" && value instanceof BigInt) && (value = value.valueOf());
      let { aliasDuplicateObjects, onAnchor, onTagObj, schema, sourceObjects } = ctx, ref;
      if (aliasDuplicateObjects && value && typeof value == "object") {
        if (ref = sourceObjects.get(value), ref)
          return ref.anchor ?? (ref.anchor = onAnchor(value)), new Alias.Alias(ref.anchor);
        ref = { anchor: null, node: null }, sourceObjects.set(value, ref);
      }
      tagName?.startsWith("!!") && (tagName = defaultTagPrefix + tagName.slice(2));
      let tagObj = findTagObject(value, tagName, schema.tags);
      if (!tagObj) {
        if (value && typeof value.toJSON == "function" && (value = value.toJSON()), !value || typeof value != "object") {
          let node2 = new Scalar.Scalar(value);
          return ref && (ref.node = node2), node2;
        }
        tagObj = value instanceof Map ? schema[identity.MAP] : Symbol.iterator in Object(value) ? schema[identity.SEQ] : schema[identity.MAP];
      }
      onTagObj && (onTagObj(tagObj), delete ctx.onTagObj);
      let node = tagObj?.createNode ? tagObj.createNode(ctx.schema, value, ctx) : typeof tagObj?.nodeClass?.from == "function" ? tagObj.nodeClass.from(ctx.schema, value, ctx) : new Scalar.Scalar(value);
      return tagName ? node.tag = tagName : tagObj.default || (node.tag = tagObj.tag), ref && (ref.node = node), node;
    }
    exports.createNode = createNode;
  }
});

// node_modules/yaml/dist/nodes/Collection.js
var require_Collection = __commonJS({
  "node_modules/yaml/dist/nodes/Collection.js"(exports) {
    "use strict";
    var createNode = require_createNode(), identity = require_identity(), Node2 = require_Node();
    function collectionFromPath(schema, path, value) {
      let v = value;
      for (let i = path.length - 1; i >= 0; --i) {
        let k = path[i];
        if (typeof k == "number" && Number.isInteger(k) && k >= 0) {
          let a = [];
          a[k] = v, v = a;
        } else
          v = /* @__PURE__ */ new Map([[k, v]]);
      }
      return createNode.createNode(v, void 0, {
        aliasDuplicateObjects: !1,
        keepUndefined: !1,
        onAnchor: () => {
          throw new Error("This should not happen, please report a bug.");
        },
        schema,
        sourceObjects: /* @__PURE__ */ new Map()
      });
    }
    var isEmptyPath = (path) => path == null || typeof path == "object" && !!path[Symbol.iterator]().next().done, Collection = class extends Node2.NodeBase {
      constructor(type, schema) {
        super(type), Object.defineProperty(this, "schema", {
          value: schema,
          configurable: !0,
          enumerable: !1,
          writable: !0
        });
      }
      /**
       * Create a copy of this collection.
       *
       * @param schema - If defined, overwrites the original's schema
       */
      clone(schema) {
        let copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
        return schema && (copy.schema = schema), copy.items = copy.items.map((it) => identity.isNode(it) || identity.isPair(it) ? it.clone(schema) : it), this.range && (copy.range = this.range.slice()), copy;
      }
      /**
       * Adds a value to the collection. For `!!map` and `!!omap` the value must
       * be a Pair instance or a `{ key, value }` object, which may not have a key
       * that already exists in the map.
       */
      addIn(path, value) {
        if (isEmptyPath(path))
          this.add(value);
        else {
          let [key, ...rest] = path, node = this.get(key, !0);
          if (identity.isCollection(node))
            node.addIn(rest, value);
          else if (node === void 0 && this.schema)
            this.set(key, collectionFromPath(this.schema, rest, value));
          else
            throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
        }
      }
      /**
       * Removes a value from the collection.
       * @returns `true` if the item was found and removed.
       */
      deleteIn(path) {
        let [key, ...rest] = path;
        if (rest.length === 0)
          return this.delete(key);
        let node = this.get(key, !0);
        if (identity.isCollection(node))
          return node.deleteIn(rest);
        throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
      }
      /**
       * Returns item at `key`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      getIn(path, keepScalar) {
        let [key, ...rest] = path, node = this.get(key, !0);
        return rest.length === 0 ? !keepScalar && identity.isScalar(node) ? node.value : node : identity.isCollection(node) ? node.getIn(rest, keepScalar) : void 0;
      }
      hasAllNullValues(allowScalar) {
        return this.items.every((node) => {
          if (!identity.isPair(node))
            return !1;
          let n = node.value;
          return n == null || allowScalar && identity.isScalar(n) && n.value == null && !n.commentBefore && !n.comment && !n.tag;
        });
      }
      /**
       * Checks if the collection includes a value with the key `key`.
       */
      hasIn(path) {
        let [key, ...rest] = path;
        if (rest.length === 0)
          return this.has(key);
        let node = this.get(key, !0);
        return identity.isCollection(node) ? node.hasIn(rest) : !1;
      }
      /**
       * Sets a value in this collection. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      setIn(path, value) {
        let [key, ...rest] = path;
        if (rest.length === 0)
          this.set(key, value);
        else {
          let node = this.get(key, !0);
          if (identity.isCollection(node))
            node.setIn(rest, value);
          else if (node === void 0 && this.schema)
            this.set(key, collectionFromPath(this.schema, rest, value));
          else
            throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
        }
      }
    };
    exports.Collection = Collection;
    exports.collectionFromPath = collectionFromPath;
    exports.isEmptyPath = isEmptyPath;
  }
});

// node_modules/yaml/dist/stringify/stringifyComment.js
var require_stringifyComment = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyComment.js"(exports) {
    "use strict";
    var stringifyComment = (str) => str.replace(/^(?!$)(?: $)?/gm, "#");
    function indentComment(comment, indent) {
      return /^\n+$/.test(comment) ? comment.substring(1) : indent ? comment.replace(/^(?! *$)/gm, indent) : comment;
    }
    var lineComment = (str, indent, comment) => str.endsWith(`
`) ? indentComment(comment, indent) : comment.includes(`
`) ? `
` + indentComment(comment, indent) : (str.endsWith(" ") ? "" : " ") + comment;
    exports.indentComment = indentComment;
    exports.lineComment = lineComment;
    exports.stringifyComment = stringifyComment;
  }
});

// node_modules/yaml/dist/stringify/foldFlowLines.js
var require_foldFlowLines = __commonJS({
  "node_modules/yaml/dist/stringify/foldFlowLines.js"(exports) {
    "use strict";
    var FOLD_FLOW = "flow", FOLD_BLOCK = "block", FOLD_QUOTED = "quoted";
    function foldFlowLines(text, indent, mode = "flow", { indentAtStart, lineWidth = 80, minContentWidth = 20, onFold, onOverflow } = {}) {
      if (!lineWidth || lineWidth < 0)
        return text;
      lineWidth < minContentWidth && (minContentWidth = 0);
      let endStep = Math.max(1 + minContentWidth, 1 + lineWidth - indent.length);
      if (text.length <= endStep)
        return text;
      let folds = [], escapedFolds = {}, end = lineWidth - indent.length;
      typeof indentAtStart == "number" && (indentAtStart > lineWidth - Math.max(2, minContentWidth) ? folds.push(0) : end = lineWidth - indentAtStart);
      let split, prev, overflow = !1, i = -1, escStart = -1, escEnd = -1;
      mode === FOLD_BLOCK && (i = consumeMoreIndentedLines(text, i, indent.length), i !== -1 && (end = i + endStep));
      for (let ch; ch = text[i += 1]; ) {
        if (mode === FOLD_QUOTED && ch === "\\") {
          switch (escStart = i, text[i + 1]) {
            case "x":
              i += 3;
              break;
            case "u":
              i += 5;
              break;
            case "U":
              i += 9;
              break;
            default:
              i += 1;
          }
          escEnd = i;
        }
        if (ch === `
`)
          mode === FOLD_BLOCK && (i = consumeMoreIndentedLines(text, i, indent.length)), end = i + indent.length + endStep, split = void 0;
        else {
          if (ch === " " && prev && prev !== " " && prev !== `
` && prev !== "	") {
            let next = text[i + 1];
            next && next !== " " && next !== `
` && next !== "	" && (split = i);
          }
          if (i >= end)
            if (split)
              folds.push(split), end = split + endStep, split = void 0;
            else if (mode === FOLD_QUOTED) {
              for (; prev === " " || prev === "	"; )
                prev = ch, ch = text[i += 1], overflow = !0;
              let j = i > escEnd + 1 ? i - 2 : escStart - 1;
              if (escapedFolds[j])
                return text;
              folds.push(j), escapedFolds[j] = !0, end = j + endStep, split = void 0;
            } else
              overflow = !0;
        }
        prev = ch;
      }
      if (overflow && onOverflow && onOverflow(), folds.length === 0)
        return text;
      onFold && onFold();
      let res = text.slice(0, folds[0]);
      for (let i2 = 0; i2 < folds.length; ++i2) {
        let fold = folds[i2], end2 = folds[i2 + 1] || text.length;
        fold === 0 ? res = `
${indent}${text.slice(0, end2)}` : (mode === FOLD_QUOTED && escapedFolds[fold] && (res += `${text[fold]}\\`), res += `
${indent}${text.slice(fold + 1, end2)}`);
      }
      return res;
    }
    function consumeMoreIndentedLines(text, i, indent) {
      let end = i, start = i + 1, ch = text[start];
      for (; ch === " " || ch === "	"; )
        if (i < start + indent)
          ch = text[++i];
        else {
          do
            ch = text[++i];
          while (ch && ch !== `
`);
          end = i, start = i + 1, ch = text[start];
        }
      return end;
    }
    exports.FOLD_BLOCK = FOLD_BLOCK;
    exports.FOLD_FLOW = FOLD_FLOW;
    exports.FOLD_QUOTED = FOLD_QUOTED;
    exports.foldFlowLines = foldFlowLines;
  }
});

// node_modules/yaml/dist/stringify/stringifyString.js
var require_stringifyString = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyString.js"(exports) {
    "use strict";
    var Scalar = require_Scalar(), foldFlowLines = require_foldFlowLines(), getFoldOptions = (ctx, isBlock) => ({
      indentAtStart: isBlock ? ctx.indent.length : ctx.indentAtStart,
      lineWidth: ctx.options.lineWidth,
      minContentWidth: ctx.options.minContentWidth
    }), containsDocumentMarker = (str) => /^(%|---|\.\.\.)/m.test(str);
    function lineLengthOverLimit(str, lineWidth, indentLength) {
      if (!lineWidth || lineWidth < 0)
        return !1;
      let limit = lineWidth - indentLength, strLen = str.length;
      if (strLen <= limit)
        return !1;
      for (let i = 0, start = 0; i < strLen; ++i)
        if (str[i] === `
`) {
          if (i - start > limit)
            return !0;
          if (start = i + 1, strLen - start <= limit)
            return !1;
        }
      return !0;
    }
    function doubleQuotedString(value, ctx) {
      let json = JSON.stringify(value);
      if (ctx.options.doubleQuotedAsJSON)
        return json;
      let { implicitKey } = ctx, minMultiLineLength = ctx.options.doubleQuotedMinMultiLineLength, indent = ctx.indent || (containsDocumentMarker(value) ? "  " : ""), str = "", start = 0;
      for (let i = 0, ch = json[i]; ch; ch = json[++i])
        if (ch === " " && json[i + 1] === "\\" && json[i + 2] === "n" && (str += json.slice(start, i) + "\\ ", i += 1, start = i, ch = "\\"), ch === "\\")
          switch (json[i + 1]) {
            case "u":
              {
                str += json.slice(start, i);
                let code2 = json.substr(i + 2, 4);
                switch (code2) {
                  case "0000":
                    str += "\\0";
                    break;
                  case "0007":
                    str += "\\a";
                    break;
                  case "000b":
                    str += "\\v";
                    break;
                  case "001b":
                    str += "\\e";
                    break;
                  case "0085":
                    str += "\\N";
                    break;
                  case "00a0":
                    str += "\\_";
                    break;
                  case "2028":
                    str += "\\L";
                    break;
                  case "2029":
                    str += "\\P";
                    break;
                  default:
                    code2.substr(0, 2) === "00" ? str += "\\x" + code2.substr(2) : str += json.substr(i, 6);
                }
                i += 5, start = i + 1;
              }
              break;
            case "n":
              if (implicitKey || json[i + 2] === '"' || json.length < minMultiLineLength)
                i += 1;
              else {
                for (str += json.slice(start, i) + `

`; json[i + 2] === "\\" && json[i + 3] === "n" && json[i + 4] !== '"'; )
                  str += `
`, i += 2;
                str += indent, json[i + 2] === " " && (str += "\\"), i += 1, start = i + 1;
              }
              break;
            default:
              i += 1;
          }
      return str = start ? str + json.slice(start) : json, implicitKey ? str : foldFlowLines.foldFlowLines(str, indent, foldFlowLines.FOLD_QUOTED, getFoldOptions(ctx, !1));
    }
    function singleQuotedString(value, ctx) {
      if (ctx.options.singleQuote === !1 || ctx.implicitKey && value.includes(`
`) || /[ \t]\n|\n[ \t]/.test(value))
        return doubleQuotedString(value, ctx);
      let indent = ctx.indent || (containsDocumentMarker(value) ? "  " : ""), res = "'" + value.replace(/'/g, "''").replace(/\n+/g, `$&
${indent}`) + "'";
      return ctx.implicitKey ? res : foldFlowLines.foldFlowLines(res, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, !1));
    }
    function quotedString(value, ctx) {
      let { singleQuote } = ctx.options, qs;
      if (singleQuote === !1)
        qs = doubleQuotedString;
      else {
        let hasDouble = value.includes('"'), hasSingle = value.includes("'");
        hasDouble && !hasSingle ? qs = singleQuotedString : hasSingle && !hasDouble ? qs = doubleQuotedString : qs = singleQuote ? singleQuotedString : doubleQuotedString;
      }
      return qs(value, ctx);
    }
    var blockEndNewlines;
    try {
      blockEndNewlines = new RegExp(`(^|(?<!
))
+(?!
|$)`, "g");
    } catch {
      blockEndNewlines = /\n+(?!\n|$)/g;
    }
    function blockString({ comment, type, value }, ctx, onComment, onChompKeep) {
      let { blockQuote, commentString, lineWidth } = ctx.options;
      if (!blockQuote || /\n[\t ]+$/.test(value))
        return quotedString(value, ctx);
      let indent = ctx.indent || (ctx.forceBlockIndent || containsDocumentMarker(value) ? "  " : ""), literal = blockQuote === "literal" ? !0 : blockQuote === "folded" || type === Scalar.Scalar.BLOCK_FOLDED ? !1 : type === Scalar.Scalar.BLOCK_LITERAL ? !0 : !lineLengthOverLimit(value, lineWidth, indent.length);
      if (!value)
        return literal ? `|
` : `>
`;
      let chomp, endStart;
      for (endStart = value.length; endStart > 0; --endStart) {
        let ch = value[endStart - 1];
        if (ch !== `
` && ch !== "	" && ch !== " ")
          break;
      }
      let end = value.substring(endStart), endNlPos = end.indexOf(`
`);
      endNlPos === -1 ? chomp = "-" : value === end || endNlPos !== end.length - 1 ? (chomp = "+", onChompKeep && onChompKeep()) : chomp = "", end && (value = value.slice(0, -end.length), end[end.length - 1] === `
` && (end = end.slice(0, -1)), end = end.replace(blockEndNewlines, `$&${indent}`));
      let startWithSpace = !1, startEnd, startNlPos = -1;
      for (startEnd = 0; startEnd < value.length; ++startEnd) {
        let ch = value[startEnd];
        if (ch === " ")
          startWithSpace = !0;
        else if (ch === `
`)
          startNlPos = startEnd;
        else
          break;
      }
      let start = value.substring(0, startNlPos < startEnd ? startNlPos + 1 : startEnd);
      start && (value = value.substring(start.length), start = start.replace(/\n+/g, `$&${indent}`));
      let header = (startWithSpace ? indent ? "2" : "1" : "") + chomp;
      if (comment && (header += " " + commentString(comment.replace(/ ?[\r\n]+/g, " ")), onComment && onComment()), !literal) {
        let foldedValue = value.replace(/\n+/g, `
$&`).replace(/(?:^|\n)([\t ].*)(?:([\n\t ]*)\n(?![\n\t ]))?/g, "$1$2").replace(/\n+/g, `$&${indent}`), literalFallback = !1, foldOptions = getFoldOptions(ctx, !0);
        blockQuote !== "folded" && type !== Scalar.Scalar.BLOCK_FOLDED && (foldOptions.onOverflow = () => {
          literalFallback = !0;
        });
        let body = foldFlowLines.foldFlowLines(`${start}${foldedValue}${end}`, indent, foldFlowLines.FOLD_BLOCK, foldOptions);
        if (!literalFallback)
          return `>${header}
${indent}${body}`;
      }
      return value = value.replace(/\n+/g, `$&${indent}`), `|${header}
${indent}${start}${value}${end}`;
    }
    function plainString(item, ctx, onComment, onChompKeep) {
      let { type, value } = item, { actualString, implicitKey, indent, indentStep, inFlow } = ctx;
      if (implicitKey && value.includes(`
`) || inFlow && /[[\]{},]/.test(value))
        return quotedString(value, ctx);
      if (/^[\n\t ,[\]{}#&*!|>'"%@`]|^[?-]$|^[?-][ \t]|[\n:][ \t]|[ \t]\n|[\n\t ]#|[\n\t :]$/.test(value))
        return implicitKey || inFlow || !value.includes(`
`) ? quotedString(value, ctx) : blockString(item, ctx, onComment, onChompKeep);
      if (!implicitKey && !inFlow && type !== Scalar.Scalar.PLAIN && value.includes(`
`))
        return blockString(item, ctx, onComment, onChompKeep);
      if (containsDocumentMarker(value)) {
        if (indent === "")
          return ctx.forceBlockIndent = !0, blockString(item, ctx, onComment, onChompKeep);
        if (implicitKey && indent === indentStep)
          return quotedString(value, ctx);
      }
      let str = value.replace(/\n+/g, `$&
${indent}`);
      if (actualString) {
        let test = (tag) => tag.default && tag.tag !== "tag:yaml.org,2002:str" && tag.test?.test(str), { compat, tags } = ctx.doc.schema;
        if (tags.some(test) || compat?.some(test))
          return quotedString(value, ctx);
      }
      return implicitKey ? str : foldFlowLines.foldFlowLines(str, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, !1));
    }
    function stringifyString(item, ctx, onComment, onChompKeep) {
      let { implicitKey, inFlow } = ctx, ss = typeof item.value == "string" ? item : Object.assign({}, item, { value: String(item.value) }), { type } = item;
      type !== Scalar.Scalar.QUOTE_DOUBLE && /[\x00-\x08\x0b-\x1f\x7f-\x9f\u{D800}-\u{DFFF}]/u.test(ss.value) && (type = Scalar.Scalar.QUOTE_DOUBLE);
      let _stringify = (_type) => {
        switch (_type) {
          case Scalar.Scalar.BLOCK_FOLDED:
          case Scalar.Scalar.BLOCK_LITERAL:
            return implicitKey || inFlow ? quotedString(ss.value, ctx) : blockString(ss, ctx, onComment, onChompKeep);
          case Scalar.Scalar.QUOTE_DOUBLE:
            return doubleQuotedString(ss.value, ctx);
          case Scalar.Scalar.QUOTE_SINGLE:
            return singleQuotedString(ss.value, ctx);
          case Scalar.Scalar.PLAIN:
            return plainString(ss, ctx, onComment, onChompKeep);
          default:
            return null;
        }
      }, res = _stringify(type);
      if (res === null) {
        let { defaultKeyType, defaultStringType } = ctx.options, t = implicitKey && defaultKeyType || defaultStringType;
        if (res = _stringify(t), res === null)
          throw new Error(`Unsupported default string type ${t}`);
      }
      return res;
    }
    exports.stringifyString = stringifyString;
  }
});

// node_modules/yaml/dist/stringify/stringify.js
var require_stringify = __commonJS({
  "node_modules/yaml/dist/stringify/stringify.js"(exports) {
    "use strict";
    var anchors = require_anchors(), identity = require_identity(), stringifyComment = require_stringifyComment(), stringifyString = require_stringifyString();
    function createStringifyContext(doc, options) {
      let opt2 = Object.assign({
        blockQuote: !0,
        commentString: stringifyComment.stringifyComment,
        defaultKeyType: null,
        defaultStringType: "PLAIN",
        directives: null,
        doubleQuotedAsJSON: !1,
        doubleQuotedMinMultiLineLength: 40,
        falseStr: "false",
        flowCollectionPadding: !0,
        indentSeq: !0,
        lineWidth: 80,
        minContentWidth: 20,
        nullStr: "null",
        simpleKeys: !1,
        singleQuote: null,
        trailingComma: !1,
        trueStr: "true",
        verifyAliasOrder: !0
      }, doc.schema.toStringOptions, options), inFlow;
      switch (opt2.collectionStyle) {
        case "block":
          inFlow = !1;
          break;
        case "flow":
          inFlow = !0;
          break;
        default:
          inFlow = null;
      }
      return {
        anchors: /* @__PURE__ */ new Set(),
        doc,
        flowCollectionPadding: opt2.flowCollectionPadding ? " " : "",
        indent: "",
        indentStep: typeof opt2.indent == "number" ? " ".repeat(opt2.indent) : "  ",
        inFlow,
        options: opt2
      };
    }
    function getTagObject(tags, item) {
      if (item.tag) {
        let match = tags.filter((t) => t.tag === item.tag);
        if (match.length > 0)
          return match.find((t) => t.format === item.format) ?? match[0];
      }
      let tagObj, obj;
      if (identity.isScalar(item)) {
        obj = item.value;
        let match = tags.filter((t) => t.identify?.(obj));
        if (match.length > 1) {
          let testMatch = match.filter((t) => t.test);
          testMatch.length > 0 && (match = testMatch);
        }
        tagObj = match.find((t) => t.format === item.format) ?? match.find((t) => !t.format);
      } else
        obj = item, tagObj = tags.find((t) => t.nodeClass && obj instanceof t.nodeClass);
      if (!tagObj) {
        let name = obj?.constructor?.name ?? (obj === null ? "null" : typeof obj);
        throw new Error(`Tag not resolved for ${name} value`);
      }
      return tagObj;
    }
    function stringifyProps(node, tagObj, { anchors: anchors$1, doc }) {
      if (!doc.directives)
        return "";
      let props = [], anchor = (identity.isScalar(node) || identity.isCollection(node)) && node.anchor;
      anchor && anchors.anchorIsValid(anchor) && (anchors$1.add(anchor), props.push(`&${anchor}`));
      let tag = node.tag ?? (tagObj.default ? null : tagObj.tag);
      return tag && props.push(doc.directives.tagString(tag)), props.join(" ");
    }
    function stringify(item, ctx, onComment, onChompKeep) {
      if (identity.isPair(item))
        return item.toString(ctx, onComment, onChompKeep);
      if (identity.isAlias(item)) {
        if (ctx.doc.directives)
          return item.toString(ctx);
        if (ctx.resolvedAliases?.has(item))
          throw new TypeError("Cannot stringify circular structure without alias nodes");
        ctx.resolvedAliases ? ctx.resolvedAliases.add(item) : ctx.resolvedAliases = /* @__PURE__ */ new Set([item]), item = item.resolve(ctx.doc);
      }
      let tagObj, node = identity.isNode(item) ? item : ctx.doc.createNode(item, { onTagObj: (o) => tagObj = o });
      tagObj ?? (tagObj = getTagObject(ctx.doc.schema.tags, node));
      let props = stringifyProps(node, tagObj, ctx);
      props.length > 0 && (ctx.indentAtStart = (ctx.indentAtStart ?? 0) + props.length + 1);
      let str = typeof tagObj.stringify == "function" ? tagObj.stringify(node, ctx, onComment, onChompKeep) : identity.isScalar(node) ? stringifyString.stringifyString(node, ctx, onComment, onChompKeep) : node.toString(ctx, onComment, onChompKeep);
      return props ? identity.isScalar(node) || str[0] === "{" || str[0] === "[" ? `${props} ${str}` : `${props}
${ctx.indent}${str}` : str;
    }
    exports.createStringifyContext = createStringifyContext;
    exports.stringify = stringify;
  }
});

// node_modules/yaml/dist/stringify/stringifyPair.js
var require_stringifyPair = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyPair.js"(exports) {
    "use strict";
    var identity = require_identity(), Scalar = require_Scalar(), stringify = require_stringify(), stringifyComment = require_stringifyComment();
    function stringifyPair({ key, value }, ctx, onComment, onChompKeep) {
      let { allNullValues, doc, indent, indentStep, options: { commentString, indentSeq, simpleKeys } } = ctx, keyComment = identity.isNode(key) && key.comment || null;
      if (simpleKeys) {
        if (keyComment)
          throw new Error("With simple keys, key nodes cannot have comments");
        if (identity.isCollection(key) || !identity.isNode(key) && typeof key == "object") {
          let msg = "With simple keys, collection cannot be used as a key value";
          throw new Error(msg);
        }
      }
      let explicitKey = !simpleKeys && (!key || keyComment && value == null && !ctx.inFlow || identity.isCollection(key) || (identity.isScalar(key) ? key.type === Scalar.Scalar.BLOCK_FOLDED || key.type === Scalar.Scalar.BLOCK_LITERAL : typeof key == "object"));
      ctx = Object.assign({}, ctx, {
        allNullValues: !1,
        implicitKey: !explicitKey && (simpleKeys || !allNullValues),
        indent: indent + indentStep
      });
      let keyCommentDone = !1, chompKeep = !1, str = stringify.stringify(key, ctx, () => keyCommentDone = !0, () => chompKeep = !0);
      if (!explicitKey && !ctx.inFlow && str.length > 1024) {
        if (simpleKeys)
          throw new Error("With simple keys, single line scalar must not span more than 1024 characters");
        explicitKey = !0;
      }
      if (ctx.inFlow) {
        if (allNullValues || value == null)
          return keyCommentDone && onComment && onComment(), str === "" ? "?" : explicitKey ? `? ${str}` : str;
      } else if (allNullValues && !simpleKeys || value == null && explicitKey)
        return str = `? ${str}`, keyComment && !keyCommentDone ? str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment)) : chompKeep && onChompKeep && onChompKeep(), str;
      keyCommentDone && (keyComment = null), explicitKey ? (keyComment && (str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment))), str = `? ${str}
${indent}:`) : (str = `${str}:`, keyComment && (str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment))));
      let vsb, vcb, valueComment;
      identity.isNode(value) ? (vsb = !!value.spaceBefore, vcb = value.commentBefore, valueComment = value.comment) : (vsb = !1, vcb = null, valueComment = null, value && typeof value == "object" && (value = doc.createNode(value))), ctx.implicitKey = !1, !explicitKey && !keyComment && identity.isScalar(value) && (ctx.indentAtStart = str.length + 1), chompKeep = !1, !indentSeq && indentStep.length >= 2 && !ctx.inFlow && !explicitKey && identity.isSeq(value) && !value.flow && !value.tag && !value.anchor && (ctx.indent = ctx.indent.substring(2));
      let valueCommentDone = !1, valueStr = stringify.stringify(value, ctx, () => valueCommentDone = !0, () => chompKeep = !0), ws = " ";
      if (keyComment || vsb || vcb) {
        if (ws = vsb ? `
` : "", vcb) {
          let cs = commentString(vcb);
          ws += `
${stringifyComment.indentComment(cs, ctx.indent)}`;
        }
        valueStr === "" && !ctx.inFlow ? ws === `
` && valueComment && (ws = `

`) : ws += `
${ctx.indent}`;
      } else if (!explicitKey && identity.isCollection(value)) {
        let vs0 = valueStr[0], nl0 = valueStr.indexOf(`
`), hasNewline = nl0 !== -1, flow2 = ctx.inFlow ?? value.flow ?? value.items.length === 0;
        if (hasNewline || !flow2) {
          let hasPropsLine = !1;
          if (hasNewline && (vs0 === "&" || vs0 === "!")) {
            let sp0 = valueStr.indexOf(" ");
            vs0 === "&" && sp0 !== -1 && sp0 < nl0 && valueStr[sp0 + 1] === "!" && (sp0 = valueStr.indexOf(" ", sp0 + 1)), (sp0 === -1 || nl0 < sp0) && (hasPropsLine = !0);
          }
          hasPropsLine || (ws = `
${ctx.indent}`);
        }
      } else (valueStr === "" || valueStr[0] === `
`) && (ws = "");
      return str += ws + valueStr, ctx.inFlow ? valueCommentDone && onComment && onComment() : valueComment && !valueCommentDone ? str += stringifyComment.lineComment(str, ctx.indent, commentString(valueComment)) : chompKeep && onChompKeep && onChompKeep(), str;
    }
    exports.stringifyPair = stringifyPair;
  }
});

// node_modules/yaml/dist/log.js
var require_log = __commonJS({
  "node_modules/yaml/dist/log.js"(exports) {
    "use strict";
    var node_process = __require("process");
    function debug(logLevel, ...messages) {
      logLevel === "debug" && console.log(...messages);
    }
    function warn(logLevel, warning) {
      (logLevel === "debug" || logLevel === "warn") && (typeof node_process.emitWarning == "function" ? node_process.emitWarning(warning) : console.warn(warning));
    }
    exports.debug = debug;
    exports.warn = warn;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/merge.js
var require_merge = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/merge.js"(exports) {
    "use strict";
    var identity = require_identity(), Scalar = require_Scalar(), MERGE_KEY = "<<", merge = {
      identify: (value) => value === MERGE_KEY || typeof value == "symbol" && value.description === MERGE_KEY,
      default: "key",
      tag: "tag:yaml.org,2002:merge",
      test: /^<<$/,
      resolve: () => Object.assign(new Scalar.Scalar(Symbol(MERGE_KEY)), {
        addToJSMap: addMergeToJSMap
      }),
      stringify: () => MERGE_KEY
    }, isMergeKey = (ctx, key) => (merge.identify(key) || identity.isScalar(key) && (!key.type || key.type === Scalar.Scalar.PLAIN) && merge.identify(key.value)) && ctx?.doc.schema.tags.some((tag) => tag.tag === merge.tag && tag.default);
    function addMergeToJSMap(ctx, map, value) {
      let source = resolveAliasValue(ctx, value);
      if (identity.isSeq(source))
        for (let it of source.items)
          mergeValue(ctx, map, it);
      else if (Array.isArray(source))
        for (let it of source)
          mergeValue(ctx, map, it);
      else
        mergeValue(ctx, map, source);
    }
    function mergeValue(ctx, map, value) {
      let source = resolveAliasValue(ctx, value);
      if (!identity.isMap(source))
        throw new Error("Merge sources must be maps or map aliases");
      let srcMap = source.toJSON(null, ctx, Map);
      for (let [key, value2] of srcMap)
        map instanceof Map ? map.has(key) || map.set(key, value2) : map instanceof Set ? map.add(key) : Object.prototype.hasOwnProperty.call(map, key) || Object.defineProperty(map, key, {
          value: value2,
          writable: !0,
          enumerable: !0,
          configurable: !0
        });
      return map;
    }
    function resolveAliasValue(ctx, value) {
      return ctx && identity.isAlias(value) ? value.resolve(ctx.doc, ctx) : value;
    }
    exports.addMergeToJSMap = addMergeToJSMap;
    exports.isMergeKey = isMergeKey;
    exports.merge = merge;
  }
});

// node_modules/yaml/dist/nodes/addPairToJSMap.js
var require_addPairToJSMap = __commonJS({
  "node_modules/yaml/dist/nodes/addPairToJSMap.js"(exports) {
    "use strict";
    var log = require_log(), merge = require_merge(), stringify = require_stringify(), identity = require_identity(), toJS = require_toJS();
    function addPairToJSMap(ctx, map, { key, value }) {
      if (identity.isNode(key) && key.addToJSMap)
        key.addToJSMap(ctx, map, value);
      else if (merge.isMergeKey(ctx, key))
        merge.addMergeToJSMap(ctx, map, value);
      else {
        let jsKey = toJS.toJS(key, "", ctx);
        if (map instanceof Map)
          map.set(jsKey, toJS.toJS(value, jsKey, ctx));
        else if (map instanceof Set)
          map.add(jsKey);
        else {
          let stringKey = stringifyKey(key, jsKey, ctx), jsValue = toJS.toJS(value, stringKey, ctx);
          stringKey in map ? Object.defineProperty(map, stringKey, {
            value: jsValue,
            writable: !0,
            enumerable: !0,
            configurable: !0
          }) : map[stringKey] = jsValue;
        }
      }
      return map;
    }
    function stringifyKey(key, jsKey, ctx) {
      if (jsKey === null)
        return "";
      if (typeof jsKey != "object")
        return String(jsKey);
      if (identity.isNode(key) && ctx?.doc) {
        let strCtx = stringify.createStringifyContext(ctx.doc, {});
        strCtx.anchors = /* @__PURE__ */ new Set();
        for (let node of ctx.anchors.keys())
          strCtx.anchors.add(node.anchor);
        strCtx.inFlow = !0, strCtx.inStringifyKey = !0;
        let strKey = key.toString(strCtx);
        if (!ctx.mapKeyWarned) {
          let jsonStr = JSON.stringify(strKey);
          jsonStr.length > 40 && (jsonStr = jsonStr.substring(0, 36) + '..."'), log.warn(ctx.doc.options.logLevel, `Keys with collection values will be stringified due to JS Object restrictions: ${jsonStr}. Set mapAsMap: true to use object keys.`), ctx.mapKeyWarned = !0;
        }
        return strKey;
      }
      return JSON.stringify(jsKey);
    }
    exports.addPairToJSMap = addPairToJSMap;
  }
});

// node_modules/yaml/dist/nodes/Pair.js
var require_Pair = __commonJS({
  "node_modules/yaml/dist/nodes/Pair.js"(exports) {
    "use strict";
    var createNode = require_createNode(), stringifyPair = require_stringifyPair(), addPairToJSMap = require_addPairToJSMap(), identity = require_identity();
    function createPair(key, value, ctx) {
      let k = createNode.createNode(key, void 0, ctx), v = createNode.createNode(value, void 0, ctx);
      return new Pair(k, v);
    }
    var Pair = class _Pair {
      constructor(key, value = null) {
        Object.defineProperty(this, identity.NODE_TYPE, { value: identity.PAIR }), this.key = key, this.value = value;
      }
      clone(schema) {
        let { key, value } = this;
        return identity.isNode(key) && (key = key.clone(schema)), identity.isNode(value) && (value = value.clone(schema)), new _Pair(key, value);
      }
      toJSON(_, ctx) {
        let pair = ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
        return addPairToJSMap.addPairToJSMap(ctx, pair, this);
      }
      toString(ctx, onComment, onChompKeep) {
        return ctx?.doc ? stringifyPair.stringifyPair(this, ctx, onComment, onChompKeep) : JSON.stringify(this);
      }
    };
    exports.Pair = Pair;
    exports.createPair = createPair;
  }
});

// node_modules/yaml/dist/stringify/stringifyCollection.js
var require_stringifyCollection = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyCollection.js"(exports) {
    "use strict";
    var identity = require_identity(), stringify = require_stringify(), stringifyComment = require_stringifyComment();
    function stringifyCollection(collection, ctx, options) {
      return (ctx.inFlow ?? collection.flow ? stringifyFlowCollection : stringifyBlockCollection)(collection, ctx, options);
    }
    function stringifyBlockCollection({ comment, items }, ctx, { blockItemPrefix, flowChars, itemIndent, onChompKeep, onComment }) {
      let { indent, options: { commentString } } = ctx, itemCtx = Object.assign({}, ctx, { indent: itemIndent, type: null }), chompKeep = !1, lines = [];
      for (let i = 0; i < items.length; ++i) {
        let item = items[i], comment2 = null;
        if (identity.isNode(item))
          !chompKeep && item.spaceBefore && lines.push(""), addCommentBefore(ctx, lines, item.commentBefore, chompKeep), item.comment && (comment2 = item.comment);
        else if (identity.isPair(item)) {
          let ik = identity.isNode(item.key) ? item.key : null;
          ik && (!chompKeep && ik.spaceBefore && lines.push(""), addCommentBefore(ctx, lines, ik.commentBefore, chompKeep));
        }
        chompKeep = !1;
        let str2 = stringify.stringify(item, itemCtx, () => comment2 = null, () => chompKeep = !0);
        comment2 && (str2 += stringifyComment.lineComment(str2, itemIndent, commentString(comment2))), chompKeep && comment2 && (chompKeep = !1), lines.push(blockItemPrefix + str2);
      }
      let str;
      if (lines.length === 0)
        str = flowChars.start + flowChars.end;
      else {
        str = lines[0];
        for (let i = 1; i < lines.length; ++i) {
          let line = lines[i];
          str += line ? `
${indent}${line}` : `
`;
        }
      }
      return comment ? (str += `
` + stringifyComment.indentComment(commentString(comment), indent), onComment && onComment()) : chompKeep && onChompKeep && onChompKeep(), str;
    }
    function stringifyFlowCollection({ items }, ctx, { flowChars, itemIndent }) {
      let { indent, indentStep, flowCollectionPadding: fcPadding, options: { commentString } } = ctx;
      itemIndent += indentStep;
      let itemCtx = Object.assign({}, ctx, {
        indent: itemIndent,
        inFlow: !0,
        type: null
      }), reqNewline = !1, linesAtValue = 0, lines = [];
      for (let i = 0; i < items.length; ++i) {
        let item = items[i], comment = null;
        if (identity.isNode(item))
          item.spaceBefore && lines.push(""), addCommentBefore(ctx, lines, item.commentBefore, !1), item.comment && (comment = item.comment);
        else if (identity.isPair(item)) {
          let ik = identity.isNode(item.key) ? item.key : null;
          ik && (ik.spaceBefore && lines.push(""), addCommentBefore(ctx, lines, ik.commentBefore, !1), ik.comment && (reqNewline = !0));
          let iv = identity.isNode(item.value) ? item.value : null;
          iv ? (iv.comment && (comment = iv.comment), iv.commentBefore && (reqNewline = !0)) : item.value == null && ik?.comment && (comment = ik.comment);
        }
        comment && (reqNewline = !0);
        let str = stringify.stringify(item, itemCtx, () => comment = null);
        reqNewline || (reqNewline = lines.length > linesAtValue || str.includes(`
`)), i < items.length - 1 ? str += "," : ctx.options.trailingComma && (ctx.options.lineWidth > 0 && (reqNewline || (reqNewline = lines.reduce((sum, line) => sum + line.length + 2, 2) + (str.length + 2) > ctx.options.lineWidth)), reqNewline && (str += ",")), comment && (str += stringifyComment.lineComment(str, itemIndent, commentString(comment))), lines.push(str), linesAtValue = lines.length;
      }
      let { start, end } = flowChars;
      if (lines.length === 0)
        return start + end;
      if (!reqNewline) {
        let len = lines.reduce((sum, line) => sum + line.length + 2, 2);
        reqNewline = ctx.options.lineWidth > 0 && len > ctx.options.lineWidth;
      }
      if (reqNewline) {
        let str = start;
        for (let line of lines)
          str += line ? `
${indentStep}${indent}${line}` : `
`;
        return `${str}
${indent}${end}`;
      } else
        return `${start}${fcPadding}${lines.join(" ")}${fcPadding}${end}`;
    }
    function addCommentBefore({ indent, options: { commentString } }, lines, comment, chompKeep) {
      if (comment && chompKeep && (comment = comment.replace(/^\n+/, "")), comment) {
        let ic = stringifyComment.indentComment(commentString(comment), indent);
        lines.push(ic.trimStart());
      }
    }
    exports.stringifyCollection = stringifyCollection;
  }
});

// node_modules/yaml/dist/nodes/YAMLMap.js
var require_YAMLMap = __commonJS({
  "node_modules/yaml/dist/nodes/YAMLMap.js"(exports) {
    "use strict";
    var stringifyCollection = require_stringifyCollection(), addPairToJSMap = require_addPairToJSMap(), Collection = require_Collection(), identity = require_identity(), Pair = require_Pair(), Scalar = require_Scalar();
    function findPair(items, key) {
      let k = identity.isScalar(key) ? key.value : key;
      for (let it of items)
        if (identity.isPair(it) && (it.key === key || it.key === k || identity.isScalar(it.key) && it.key.value === k))
          return it;
    }
    var YAMLMap = class extends Collection.Collection {
      static get tagName() {
        return "tag:yaml.org,2002:map";
      }
      constructor(schema) {
        super(identity.MAP, schema), this.items = [];
      }
      /**
       * A generic collection parsing method that can be extended
       * to other node classes that inherit from YAMLMap
       */
      static from(schema, obj, ctx) {
        let { keepUndefined, replacer } = ctx, map = new this(schema), add = (key, value) => {
          if (typeof replacer == "function")
            value = replacer.call(obj, key, value);
          else if (Array.isArray(replacer) && !replacer.includes(key))
            return;
          (value !== void 0 || keepUndefined) && map.items.push(Pair.createPair(key, value, ctx));
        };
        if (obj instanceof Map)
          for (let [key, value] of obj)
            add(key, value);
        else if (obj && typeof obj == "object")
          for (let key of Object.keys(obj))
            add(key, obj[key]);
        return typeof schema.sortMapEntries == "function" && map.items.sort(schema.sortMapEntries), map;
      }
      /**
       * Adds a value to the collection.
       *
       * @param overwrite - If not set `true`, using a key that is already in the
       *   collection will throw. Otherwise, overwrites the previous value.
       */
      add(pair, overwrite) {
        let _pair;
        identity.isPair(pair) ? _pair = pair : !pair || typeof pair != "object" || !("key" in pair) ? _pair = new Pair.Pair(pair, pair?.value) : _pair = new Pair.Pair(pair.key, pair.value);
        let prev = findPair(this.items, _pair.key), sortEntries = this.schema?.sortMapEntries;
        if (prev) {
          if (!overwrite)
            throw new Error(`Key ${_pair.key} already set`);
          identity.isScalar(prev.value) && Scalar.isScalarValue(_pair.value) ? prev.value.value = _pair.value : prev.value = _pair.value;
        } else if (sortEntries) {
          let i = this.items.findIndex((item) => sortEntries(_pair, item) < 0);
          i === -1 ? this.items.push(_pair) : this.items.splice(i, 0, _pair);
        } else
          this.items.push(_pair);
      }
      delete(key) {
        let it = findPair(this.items, key);
        return it ? this.items.splice(this.items.indexOf(it), 1).length > 0 : !1;
      }
      get(key, keepScalar) {
        let node = findPair(this.items, key)?.value;
        return (!keepScalar && identity.isScalar(node) ? node.value : node) ?? void 0;
      }
      has(key) {
        return !!findPair(this.items, key);
      }
      set(key, value) {
        this.add(new Pair.Pair(key, value), !0);
      }
      /**
       * @param ctx - Conversion context, originally set in Document#toJS()
       * @param {Class} Type - If set, forces the returned collection type
       * @returns Instance of Type, Map, or Object
       */
      toJSON(_, ctx, Type) {
        let map = Type ? new Type() : ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
        ctx?.onCreate && ctx.onCreate(map);
        for (let item of this.items)
          addPairToJSMap.addPairToJSMap(ctx, map, item);
        return map;
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        for (let item of this.items)
          if (!identity.isPair(item))
            throw new Error(`Map items must all be pairs; found ${JSON.stringify(item)} instead`);
        return !ctx.allNullValues && this.hasAllNullValues(!1) && (ctx = Object.assign({}, ctx, { allNullValues: !0 })), stringifyCollection.stringifyCollection(this, ctx, {
          blockItemPrefix: "",
          flowChars: { start: "{", end: "}" },
          itemIndent: ctx.indent || "",
          onChompKeep,
          onComment
        });
      }
    };
    exports.YAMLMap = YAMLMap;
    exports.findPair = findPair;
  }
});

// node_modules/yaml/dist/schema/common/map.js
var require_map = __commonJS({
  "node_modules/yaml/dist/schema/common/map.js"(exports) {
    "use strict";
    var identity = require_identity(), YAMLMap = require_YAMLMap(), map = {
      collection: "map",
      default: !0,
      nodeClass: YAMLMap.YAMLMap,
      tag: "tag:yaml.org,2002:map",
      resolve(map2, onError) {
        return identity.isMap(map2) || onError("Expected a mapping for this tag"), map2;
      },
      createNode: (schema, obj, ctx) => YAMLMap.YAMLMap.from(schema, obj, ctx)
    };
    exports.map = map;
  }
});

// node_modules/yaml/dist/nodes/YAMLSeq.js
var require_YAMLSeq = __commonJS({
  "node_modules/yaml/dist/nodes/YAMLSeq.js"(exports) {
    "use strict";
    var createNode = require_createNode(), stringifyCollection = require_stringifyCollection(), Collection = require_Collection(), identity = require_identity(), Scalar = require_Scalar(), toJS = require_toJS(), YAMLSeq = class extends Collection.Collection {
      static get tagName() {
        return "tag:yaml.org,2002:seq";
      }
      constructor(schema) {
        super(identity.SEQ, schema), this.items = [];
      }
      add(value) {
        this.items.push(value);
      }
      /**
       * Removes a value from the collection.
       *
       * `key` must contain a representation of an integer for this to succeed.
       * It may be wrapped in a `Scalar`.
       *
       * @returns `true` if the item was found and removed.
       */
      delete(key) {
        let idx = asItemIndex(key);
        return typeof idx != "number" ? !1 : this.items.splice(idx, 1).length > 0;
      }
      get(key, keepScalar) {
        let idx = asItemIndex(key);
        if (typeof idx != "number")
          return;
        let it = this.items[idx];
        return !keepScalar && identity.isScalar(it) ? it.value : it;
      }
      /**
       * Checks if the collection includes a value with the key `key`.
       *
       * `key` must contain a representation of an integer for this to succeed.
       * It may be wrapped in a `Scalar`.
       */
      has(key) {
        let idx = asItemIndex(key);
        return typeof idx == "number" && idx < this.items.length;
      }
      /**
       * Sets a value in this collection. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       *
       * If `key` does not contain a representation of an integer, this will throw.
       * It may be wrapped in a `Scalar`.
       */
      set(key, value) {
        let idx = asItemIndex(key);
        if (typeof idx != "number")
          throw new Error(`Expected a valid index, not ${key}.`);
        let prev = this.items[idx];
        identity.isScalar(prev) && Scalar.isScalarValue(value) ? prev.value = value : this.items[idx] = value;
      }
      toJSON(_, ctx) {
        let seq = [];
        ctx?.onCreate && ctx.onCreate(seq);
        let i = 0;
        for (let item of this.items)
          seq.push(toJS.toJS(item, String(i++), ctx));
        return seq;
      }
      toString(ctx, onComment, onChompKeep) {
        return ctx ? stringifyCollection.stringifyCollection(this, ctx, {
          blockItemPrefix: "- ",
          flowChars: { start: "[", end: "]" },
          itemIndent: (ctx.indent || "") + "  ",
          onChompKeep,
          onComment
        }) : JSON.stringify(this);
      }
      static from(schema, obj, ctx) {
        let { replacer } = ctx, seq = new this(schema);
        if (obj && Symbol.iterator in Object(obj)) {
          let i = 0;
          for (let it of obj) {
            if (typeof replacer == "function") {
              let key = obj instanceof Set ? it : String(i++);
              it = replacer.call(obj, key, it);
            }
            seq.items.push(createNode.createNode(it, void 0, ctx));
          }
        }
        return seq;
      }
    };
    function asItemIndex(key) {
      let idx = identity.isScalar(key) ? key.value : key;
      return idx && typeof idx == "string" && (idx = Number(idx)), typeof idx == "number" && Number.isInteger(idx) && idx >= 0 ? idx : null;
    }
    exports.YAMLSeq = YAMLSeq;
  }
});

// node_modules/yaml/dist/schema/common/seq.js
var require_seq = __commonJS({
  "node_modules/yaml/dist/schema/common/seq.js"(exports) {
    "use strict";
    var identity = require_identity(), YAMLSeq = require_YAMLSeq(), seq = {
      collection: "seq",
      default: !0,
      nodeClass: YAMLSeq.YAMLSeq,
      tag: "tag:yaml.org,2002:seq",
      resolve(seq2, onError) {
        return identity.isSeq(seq2) || onError("Expected a sequence for this tag"), seq2;
      },
      createNode: (schema, obj, ctx) => YAMLSeq.YAMLSeq.from(schema, obj, ctx)
    };
    exports.seq = seq;
  }
});

// node_modules/yaml/dist/schema/common/string.js
var require_string = __commonJS({
  "node_modules/yaml/dist/schema/common/string.js"(exports) {
    "use strict";
    var stringifyString = require_stringifyString(), string = {
      identify: (value) => typeof value == "string",
      default: !0,
      tag: "tag:yaml.org,2002:str",
      resolve: (str) => str,
      stringify(item, ctx, onComment, onChompKeep) {
        return ctx = Object.assign({ actualString: !0 }, ctx), stringifyString.stringifyString(item, ctx, onComment, onChompKeep);
      }
    };
    exports.string = string;
  }
});

// node_modules/yaml/dist/schema/common/null.js
var require_null = __commonJS({
  "node_modules/yaml/dist/schema/common/null.js"(exports) {
    "use strict";
    var Scalar = require_Scalar(), nullTag = {
      identify: (value) => value == null,
      createNode: () => new Scalar.Scalar(null),
      default: !0,
      tag: "tag:yaml.org,2002:null",
      test: /^(?:~|[Nn]ull|NULL)?$/,
      resolve: () => new Scalar.Scalar(null),
      stringify: ({ source }, ctx) => typeof source == "string" && nullTag.test.test(source) ? source : ctx.options.nullStr
    };
    exports.nullTag = nullTag;
  }
});

// node_modules/yaml/dist/schema/core/bool.js
var require_bool = __commonJS({
  "node_modules/yaml/dist/schema/core/bool.js"(exports) {
    "use strict";
    var Scalar = require_Scalar(), boolTag = {
      identify: (value) => typeof value == "boolean",
      default: !0,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:[Tt]rue|TRUE|[Ff]alse|FALSE)$/,
      resolve: (str) => new Scalar.Scalar(str[0] === "t" || str[0] === "T"),
      stringify({ source, value }, ctx) {
        if (source && boolTag.test.test(source)) {
          let sv = source[0] === "t" || source[0] === "T";
          if (value === sv)
            return source;
        }
        return value ? ctx.options.trueStr : ctx.options.falseStr;
      }
    };
    exports.boolTag = boolTag;
  }
});

// node_modules/yaml/dist/stringify/stringifyNumber.js
var require_stringifyNumber = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyNumber.js"(exports) {
    "use strict";
    function stringifyNumber({ format, minFractionDigits, tag, value }) {
      if (typeof value == "bigint")
        return String(value);
      let num = typeof value == "number" ? value : Number(value);
      if (!isFinite(num))
        return isNaN(num) ? ".nan" : num < 0 ? "-.inf" : ".inf";
      let n = Object.is(value, -0) ? "-0" : JSON.stringify(value);
      if (!format && minFractionDigits && (!tag || tag === "tag:yaml.org,2002:float") && /^-?\d/.test(n) && !n.includes("e")) {
        let i = n.indexOf(".");
        i < 0 && (i = n.length, n += ".");
        let d = minFractionDigits - (n.length - i - 1);
        for (; d-- > 0; )
          n += "0";
      }
      return n;
    }
    exports.stringifyNumber = stringifyNumber;
  }
});

// node_modules/yaml/dist/schema/core/float.js
var require_float = __commonJS({
  "node_modules/yaml/dist/schema/core/float.js"(exports) {
    "use strict";
    var Scalar = require_Scalar(), stringifyNumber = require_stringifyNumber(), floatNaN = {
      identify: (value) => typeof value == "number",
      default: !0,
      tag: "tag:yaml.org,2002:float",
      test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
      resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
      stringify: stringifyNumber.stringifyNumber
    }, floatExp = {
      identify: (value) => typeof value == "number",
      default: !0,
      tag: "tag:yaml.org,2002:float",
      format: "EXP",
      test: /^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)[eE][-+]?[0-9]+$/,
      resolve: (str) => parseFloat(str),
      stringify(node) {
        let num = Number(node.value);
        return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
      }
    }, float = {
      identify: (value) => typeof value == "number",
      default: !0,
      tag: "tag:yaml.org,2002:float",
      test: /^[-+]?(?:\.[0-9]+|[0-9]+\.[0-9]*)$/,
      resolve(str) {
        let node = new Scalar.Scalar(parseFloat(str)), dot = str.indexOf(".");
        return dot !== -1 && str[str.length - 1] === "0" && (node.minFractionDigits = str.length - dot - 1), node;
      },
      stringify: stringifyNumber.stringifyNumber
    };
    exports.float = float;
    exports.floatExp = floatExp;
    exports.floatNaN = floatNaN;
  }
});

// node_modules/yaml/dist/schema/core/int.js
var require_int = __commonJS({
  "node_modules/yaml/dist/schema/core/int.js"(exports) {
    "use strict";
    var stringifyNumber = require_stringifyNumber(), intIdentify = (value) => typeof value == "bigint" || Number.isInteger(value), intResolve = (str, offset, radix, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str.substring(offset), radix);
    function intStringify(node, radix, prefix2) {
      let { value } = node;
      return intIdentify(value) && value >= 0 ? prefix2 + value.toString(radix) : stringifyNumber.stringifyNumber(node);
    }
    var intOct = {
      identify: (value) => intIdentify(value) && value >= 0,
      default: !0,
      tag: "tag:yaml.org,2002:int",
      format: "OCT",
      test: /^0o[0-7]+$/,
      resolve: (str, _onError, opt2) => intResolve(str, 2, 8, opt2),
      stringify: (node) => intStringify(node, 8, "0o")
    }, int = {
      identify: intIdentify,
      default: !0,
      tag: "tag:yaml.org,2002:int",
      test: /^[-+]?[0-9]+$/,
      resolve: (str, _onError, opt2) => intResolve(str, 0, 10, opt2),
      stringify: stringifyNumber.stringifyNumber
    }, intHex = {
      identify: (value) => intIdentify(value) && value >= 0,
      default: !0,
      tag: "tag:yaml.org,2002:int",
      format: "HEX",
      test: /^0x[0-9a-fA-F]+$/,
      resolve: (str, _onError, opt2) => intResolve(str, 2, 16, opt2),
      stringify: (node) => intStringify(node, 16, "0x")
    };
    exports.int = int;
    exports.intHex = intHex;
    exports.intOct = intOct;
  }
});

// node_modules/yaml/dist/schema/core/schema.js
var require_schema = __commonJS({
  "node_modules/yaml/dist/schema/core/schema.js"(exports) {
    "use strict";
    var map = require_map(), _null = require_null(), seq = require_seq(), string = require_string(), bool = require_bool(), float = require_float(), int = require_int(), schema = [
      map.map,
      seq.seq,
      string.string,
      _null.nullTag,
      bool.boolTag,
      int.intOct,
      int.int,
      int.intHex,
      float.floatNaN,
      float.floatExp,
      float.float
    ];
    exports.schema = schema;
  }
});

// node_modules/yaml/dist/schema/json/schema.js
var require_schema2 = __commonJS({
  "node_modules/yaml/dist/schema/json/schema.js"(exports) {
    "use strict";
    var Scalar = require_Scalar(), map = require_map(), seq = require_seq();
    function intIdentify(value) {
      return typeof value == "bigint" || Number.isInteger(value);
    }
    var stringifyJSON = ({ value }) => JSON.stringify(value), jsonScalars = [
      {
        identify: (value) => typeof value == "string",
        default: !0,
        tag: "tag:yaml.org,2002:str",
        resolve: (str) => str,
        stringify: stringifyJSON
      },
      {
        identify: (value) => value == null,
        createNode: () => new Scalar.Scalar(null),
        default: !0,
        tag: "tag:yaml.org,2002:null",
        test: /^null$/,
        resolve: () => null,
        stringify: stringifyJSON
      },
      {
        identify: (value) => typeof value == "boolean",
        default: !0,
        tag: "tag:yaml.org,2002:bool",
        test: /^true$|^false$/,
        resolve: (str) => str === "true",
        stringify: stringifyJSON
      },
      {
        identify: intIdentify,
        default: !0,
        tag: "tag:yaml.org,2002:int",
        test: /^-?(?:0|[1-9][0-9]*)$/,
        resolve: (str, _onError, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str, 10),
        stringify: ({ value }) => intIdentify(value) ? value.toString() : JSON.stringify(value)
      },
      {
        identify: (value) => typeof value == "number",
        default: !0,
        tag: "tag:yaml.org,2002:float",
        test: /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$/,
        resolve: (str) => parseFloat(str),
        stringify: stringifyJSON
      }
    ], jsonError = {
      default: !0,
      tag: "",
      test: /^/,
      resolve(str, onError) {
        return onError(`Unresolved plain scalar ${JSON.stringify(str)}`), str;
      }
    }, schema = [map.map, seq.seq].concat(jsonScalars, jsonError);
    exports.schema = schema;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/binary.js
var require_binary = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/binary.js"(exports) {
    "use strict";
    var node_buffer = __require("buffer"), Scalar = require_Scalar(), stringifyString = require_stringifyString(), binary = {
      identify: (value) => value instanceof Uint8Array,
      // Buffer inherits from Uint8Array
      default: !1,
      tag: "tag:yaml.org,2002:binary",
      /**
       * Returns a Buffer in node and an Uint8Array in browsers
       *
       * To use the resulting buffer as an image, you'll want to do something like:
       *
       *   const blob = new Blob([buffer], { type: 'image/jpeg' })
       *   document.querySelector('#photo').src = URL.createObjectURL(blob)
       */
      resolve(src, onError) {
        if (typeof node_buffer.Buffer == "function")
          return node_buffer.Buffer.from(src, "base64");
        if (typeof atob == "function") {
          let str = atob(src.replace(/[\n\r]/g, "")), buffer = new Uint8Array(str.length);
          for (let i = 0; i < str.length; ++i)
            buffer[i] = str.charCodeAt(i);
          return buffer;
        } else
          return onError("This environment does not support reading binary tags; either Buffer or atob is required"), src;
      },
      stringify({ comment, type, value }, ctx, onComment, onChompKeep) {
        if (!value)
          return "";
        let buf = value, str;
        if (typeof node_buffer.Buffer == "function")
          str = buf instanceof node_buffer.Buffer ? buf.toString("base64") : node_buffer.Buffer.from(buf.buffer).toString("base64");
        else if (typeof btoa == "function") {
          let s = "";
          for (let i = 0; i < buf.length; ++i)
            s += String.fromCharCode(buf[i]);
          str = btoa(s);
        } else
          throw new Error("This environment does not support writing binary tags; either Buffer or btoa is required");
        if (type ?? (type = Scalar.Scalar.BLOCK_LITERAL), type !== Scalar.Scalar.QUOTE_DOUBLE) {
          let lineWidth = Math.max(ctx.options.lineWidth - ctx.indent.length, ctx.options.minContentWidth), n = Math.ceil(str.length / lineWidth), lines = new Array(n);
          for (let i = 0, o = 0; i < n; ++i, o += lineWidth)
            lines[i] = str.substr(o, lineWidth);
          str = lines.join(type === Scalar.Scalar.BLOCK_LITERAL ? `
` : " ");
        }
        return stringifyString.stringifyString({ comment, type, value: str }, ctx, onComment, onChompKeep);
      }
    };
    exports.binary = binary;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/pairs.js
var require_pairs = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/pairs.js"(exports) {
    "use strict";
    var identity = require_identity(), Pair = require_Pair(), Scalar = require_Scalar(), YAMLSeq = require_YAMLSeq();
    function resolvePairs(seq, onError) {
      if (identity.isSeq(seq))
        for (let i = 0; i < seq.items.length; ++i) {
          let item = seq.items[i];
          if (!identity.isPair(item)) {
            if (identity.isMap(item)) {
              item.items.length > 1 && onError("Each pair must have its own sequence indicator");
              let pair = item.items[0] || new Pair.Pair(new Scalar.Scalar(null));
              if (item.commentBefore && (pair.key.commentBefore = pair.key.commentBefore ? `${item.commentBefore}
${pair.key.commentBefore}` : item.commentBefore), item.comment) {
                let cn = pair.value ?? pair.key;
                cn.comment = cn.comment ? `${item.comment}
${cn.comment}` : item.comment;
              }
              item = pair;
            }
            seq.items[i] = identity.isPair(item) ? item : new Pair.Pair(item);
          }
        }
      else
        onError("Expected a sequence for this tag");
      return seq;
    }
    function createPairs(schema, iterable, ctx) {
      let { replacer } = ctx, pairs2 = new YAMLSeq.YAMLSeq(schema);
      pairs2.tag = "tag:yaml.org,2002:pairs";
      let i = 0;
      if (iterable && Symbol.iterator in Object(iterable))
        for (let it of iterable) {
          typeof replacer == "function" && (it = replacer.call(iterable, String(i++), it));
          let key, value;
          if (Array.isArray(it))
            if (it.length === 2)
              key = it[0], value = it[1];
            else
              throw new TypeError(`Expected [key, value] tuple: ${it}`);
          else if (it && it instanceof Object) {
            let keys = Object.keys(it);
            if (keys.length === 1)
              key = keys[0], value = it[key];
            else
              throw new TypeError(`Expected tuple with one key, not ${keys.length} keys`);
          } else
            key = it;
          pairs2.items.push(Pair.createPair(key, value, ctx));
        }
      return pairs2;
    }
    var pairs = {
      collection: "seq",
      default: !1,
      tag: "tag:yaml.org,2002:pairs",
      resolve: resolvePairs,
      createNode: createPairs
    };
    exports.createPairs = createPairs;
    exports.pairs = pairs;
    exports.resolvePairs = resolvePairs;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/omap.js
var require_omap = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/omap.js"(exports) {
    "use strict";
    var identity = require_identity(), toJS = require_toJS(), YAMLMap = require_YAMLMap(), YAMLSeq = require_YAMLSeq(), pairs = require_pairs(), YAMLOMap = class _YAMLOMap extends YAMLSeq.YAMLSeq {
      constructor() {
        super(), this.add = YAMLMap.YAMLMap.prototype.add.bind(this), this.delete = YAMLMap.YAMLMap.prototype.delete.bind(this), this.get = YAMLMap.YAMLMap.prototype.get.bind(this), this.has = YAMLMap.YAMLMap.prototype.has.bind(this), this.set = YAMLMap.YAMLMap.prototype.set.bind(this), this.tag = _YAMLOMap.tag;
      }
      /**
       * If `ctx` is given, the return type is actually `Map<unknown, unknown>`,
       * but TypeScript won't allow widening the signature of a child method.
       */
      toJSON(_, ctx) {
        if (!ctx)
          return super.toJSON(_);
        let map = /* @__PURE__ */ new Map();
        ctx?.onCreate && ctx.onCreate(map);
        for (let pair of this.items) {
          let key, value;
          if (identity.isPair(pair) ? (key = toJS.toJS(pair.key, "", ctx), value = toJS.toJS(pair.value, key, ctx)) : key = toJS.toJS(pair, "", ctx), map.has(key))
            throw new Error("Ordered maps must not include duplicate keys");
          map.set(key, value);
        }
        return map;
      }
      static from(schema, iterable, ctx) {
        let pairs$1 = pairs.createPairs(schema, iterable, ctx), omap2 = new this();
        return omap2.items = pairs$1.items, omap2;
      }
    };
    YAMLOMap.tag = "tag:yaml.org,2002:omap";
    var omap = {
      collection: "seq",
      identify: (value) => value instanceof Map,
      nodeClass: YAMLOMap,
      default: !1,
      tag: "tag:yaml.org,2002:omap",
      resolve(seq, onError) {
        let pairs$1 = pairs.resolvePairs(seq, onError), seenKeys = [];
        for (let { key } of pairs$1.items)
          identity.isScalar(key) && (seenKeys.includes(key.value) ? onError(`Ordered maps must not include duplicate keys: ${key.value}`) : seenKeys.push(key.value));
        return Object.assign(new YAMLOMap(), pairs$1);
      },
      createNode: (schema, iterable, ctx) => YAMLOMap.from(schema, iterable, ctx)
    };
    exports.YAMLOMap = YAMLOMap;
    exports.omap = omap;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/bool.js
var require_bool2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/bool.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    function boolStringify({ value, source }, ctx) {
      return source && (value ? trueTag : falseTag).test.test(source) ? source : value ? ctx.options.trueStr : ctx.options.falseStr;
    }
    var trueTag = {
      identify: (value) => value === !0,
      default: !0,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:Y|y|[Yy]es|YES|[Tt]rue|TRUE|[Oo]n|ON)$/,
      resolve: () => new Scalar.Scalar(!0),
      stringify: boolStringify
    }, falseTag = {
      identify: (value) => value === !1,
      default: !0,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:N|n|[Nn]o|NO|[Ff]alse|FALSE|[Oo]ff|OFF)$/,
      resolve: () => new Scalar.Scalar(!1),
      stringify: boolStringify
    };
    exports.falseTag = falseTag;
    exports.trueTag = trueTag;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/float.js
var require_float2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/float.js"(exports) {
    "use strict";
    var Scalar = require_Scalar(), stringifyNumber = require_stringifyNumber(), floatNaN = {
      identify: (value) => typeof value == "number",
      default: !0,
      tag: "tag:yaml.org,2002:float",
      test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
      resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
      stringify: stringifyNumber.stringifyNumber
    }, floatExp = {
      identify: (value) => typeof value == "number",
      default: !0,
      tag: "tag:yaml.org,2002:float",
      format: "EXP",
      test: /^[-+]?(?:[0-9][0-9_]*)?(?:\.[0-9_]*)?[eE][-+]?[0-9]+$/,
      resolve: (str) => parseFloat(str.replace(/_/g, "")),
      stringify(node) {
        let num = Number(node.value);
        return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
      }
    }, float = {
      identify: (value) => typeof value == "number",
      default: !0,
      tag: "tag:yaml.org,2002:float",
      test: /^[-+]?(?:[0-9][0-9_]*)?\.[0-9_]*$/,
      resolve(str) {
        let node = new Scalar.Scalar(parseFloat(str.replace(/_/g, ""))), dot = str.indexOf(".");
        if (dot !== -1) {
          let f = str.substring(dot + 1).replace(/_/g, "");
          f[f.length - 1] === "0" && (node.minFractionDigits = f.length);
        }
        return node;
      },
      stringify: stringifyNumber.stringifyNumber
    };
    exports.float = float;
    exports.floatExp = floatExp;
    exports.floatNaN = floatNaN;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/int.js
var require_int2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/int.js"(exports) {
    "use strict";
    var stringifyNumber = require_stringifyNumber(), intIdentify = (value) => typeof value == "bigint" || Number.isInteger(value);
    function intResolve(str, offset, radix, { intAsBigInt }) {
      let sign = str[0];
      if ((sign === "-" || sign === "+") && (offset += 1), str = str.substring(offset).replace(/_/g, ""), intAsBigInt) {
        switch (radix) {
          case 2:
            str = `0b${str}`;
            break;
          case 8:
            str = `0o${str}`;
            break;
          case 16:
            str = `0x${str}`;
            break;
        }
        let n2 = BigInt(str);
        return sign === "-" ? BigInt(-1) * n2 : n2;
      }
      let n = parseInt(str, radix);
      return sign === "-" ? -1 * n : n;
    }
    function intStringify(node, radix, prefix2) {
      let { value } = node;
      if (intIdentify(value)) {
        let str = value.toString(radix);
        return value < 0 ? "-" + prefix2 + str.substr(1) : prefix2 + str;
      }
      return stringifyNumber.stringifyNumber(node);
    }
    var intBin = {
      identify: intIdentify,
      default: !0,
      tag: "tag:yaml.org,2002:int",
      format: "BIN",
      test: /^[-+]?0b[0-1_]+$/,
      resolve: (str, _onError, opt2) => intResolve(str, 2, 2, opt2),
      stringify: (node) => intStringify(node, 2, "0b")
    }, intOct = {
      identify: intIdentify,
      default: !0,
      tag: "tag:yaml.org,2002:int",
      format: "OCT",
      test: /^[-+]?0[0-7_]+$/,
      resolve: (str, _onError, opt2) => intResolve(str, 1, 8, opt2),
      stringify: (node) => intStringify(node, 8, "0")
    }, int = {
      identify: intIdentify,
      default: !0,
      tag: "tag:yaml.org,2002:int",
      test: /^[-+]?[0-9][0-9_]*$/,
      resolve: (str, _onError, opt2) => intResolve(str, 0, 10, opt2),
      stringify: stringifyNumber.stringifyNumber
    }, intHex = {
      identify: intIdentify,
      default: !0,
      tag: "tag:yaml.org,2002:int",
      format: "HEX",
      test: /^[-+]?0x[0-9a-fA-F_]+$/,
      resolve: (str, _onError, opt2) => intResolve(str, 2, 16, opt2),
      stringify: (node) => intStringify(node, 16, "0x")
    };
    exports.int = int;
    exports.intBin = intBin;
    exports.intHex = intHex;
    exports.intOct = intOct;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/set.js
var require_set = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/set.js"(exports) {
    "use strict";
    var identity = require_identity(), Pair = require_Pair(), YAMLMap = require_YAMLMap(), YAMLSet = class _YAMLSet extends YAMLMap.YAMLMap {
      constructor(schema) {
        super(schema), this.tag = _YAMLSet.tag;
      }
      add(key) {
        let pair;
        identity.isPair(key) ? pair = key : key && typeof key == "object" && "key" in key && "value" in key && key.value === null ? pair = new Pair.Pair(key.key, null) : pair = new Pair.Pair(key, null), YAMLMap.findPair(this.items, pair.key) || this.items.push(pair);
      }
      /**
       * If `keepPair` is `true`, returns the Pair matching `key`.
       * Otherwise, returns the value of that Pair's key.
       */
      get(key, keepPair) {
        let pair = YAMLMap.findPair(this.items, key);
        return !keepPair && identity.isPair(pair) ? identity.isScalar(pair.key) ? pair.key.value : pair.key : pair;
      }
      set(key, value) {
        if (typeof value != "boolean")
          throw new Error(`Expected boolean value for set(key, value) in a YAML set, not ${typeof value}`);
        let prev = YAMLMap.findPair(this.items, key);
        prev && !value ? this.items.splice(this.items.indexOf(prev), 1) : !prev && value && this.items.push(new Pair.Pair(key));
      }
      toJSON(_, ctx) {
        return super.toJSON(_, ctx, Set);
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        if (this.hasAllNullValues(!0))
          return super.toString(Object.assign({}, ctx, { allNullValues: !0 }), onComment, onChompKeep);
        throw new Error("Set items must all have null values");
      }
      static from(schema, iterable, ctx) {
        let { replacer } = ctx, set2 = new this(schema);
        if (iterable && Symbol.iterator in Object(iterable))
          for (let value of iterable)
            typeof replacer == "function" && (value = replacer.call(iterable, value, value)), set2.items.push(Pair.createPair(value, null, ctx));
        return set2;
      }
    };
    YAMLSet.tag = "tag:yaml.org,2002:set";
    var set = {
      collection: "map",
      identify: (value) => value instanceof Set,
      nodeClass: YAMLSet,
      default: !1,
      tag: "tag:yaml.org,2002:set",
      createNode: (schema, iterable, ctx) => YAMLSet.from(schema, iterable, ctx),
      resolve(map, onError) {
        if (identity.isMap(map)) {
          if (map.hasAllNullValues(!0))
            return Object.assign(new YAMLSet(), map);
          onError("Set items must all have null values");
        } else
          onError("Expected a mapping for this tag");
        return map;
      }
    };
    exports.YAMLSet = YAMLSet;
    exports.set = set;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/timestamp.js
var require_timestamp = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/timestamp.js"(exports) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    function parseSexagesimal(str, asBigInt) {
      let sign = str[0], parts = sign === "-" || sign === "+" ? str.substring(1) : str, num = (n) => asBigInt ? BigInt(n) : Number(n), res = parts.replace(/_/g, "").split(":").reduce((res2, p) => res2 * num(60) + num(p), num(0));
      return sign === "-" ? num(-1) * res : res;
    }
    function stringifySexagesimal(node) {
      let { value } = node, num = (n) => n;
      if (typeof value == "bigint")
        num = (n) => BigInt(n);
      else if (isNaN(value) || !isFinite(value))
        return stringifyNumber.stringifyNumber(node);
      let sign = "";
      value < 0 && (sign = "-", value *= num(-1));
      let _60 = num(60), parts = [value % _60];
      return value < 60 ? parts.unshift(0) : (value = (value - parts[0]) / _60, parts.unshift(value % _60), value >= 60 && (value = (value - parts[0]) / _60, parts.unshift(value))), sign + parts.map((n) => String(n).padStart(2, "0")).join(":").replace(/000000\d*$/, "");
    }
    var intTime = {
      identify: (value) => typeof value == "bigint" || Number.isInteger(value),
      default: !0,
      tag: "tag:yaml.org,2002:int",
      format: "TIME",
      test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+$/,
      resolve: (str, _onError, { intAsBigInt }) => parseSexagesimal(str, intAsBigInt),
      stringify: stringifySexagesimal
    }, floatTime = {
      identify: (value) => typeof value == "number",
      default: !0,
      tag: "tag:yaml.org,2002:float",
      format: "TIME",
      test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\.[0-9_]*$/,
      resolve: (str) => parseSexagesimal(str, !1),
      stringify: stringifySexagesimal
    }, timestamp = {
      identify: (value) => value instanceof Date,
      default: !0,
      tag: "tag:yaml.org,2002:timestamp",
      // If the time zone is omitted, the timestamp is assumed to be specified in UTC. The time part
      // may be omitted altogether, resulting in a date format. In such a case, the time part is
      // assumed to be 00:00:00Z (start of day, UTC).
      test: RegExp("^([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})(?:(?:t|T|[ \\t]+)([0-9]{1,2}):([0-9]{1,2}):([0-9]{1,2}(\\.[0-9]+)?)(?:[ \\t]*(Z|[-+][012]?[0-9](?::[0-9]{2})?))?)?$"),
      resolve(str) {
        let match = str.match(timestamp.test);
        if (!match)
          throw new Error("!!timestamp expects a date, starting with yyyy-mm-dd");
        let [, year, month, day, hour, minute, second] = match.map(Number), millisec = match[7] ? Number((match[7] + "00").substr(1, 3)) : 0, date = Date.UTC(year, month - 1, day, hour || 0, minute || 0, second || 0, millisec), tz = match[8];
        if (tz && tz !== "Z") {
          let d = parseSexagesimal(tz, !1);
          Math.abs(d) < 30 && (d *= 60), date -= 6e4 * d;
        }
        return new Date(date);
      },
      stringify: ({ value }) => value?.toISOString().replace(/(T00:00:00)?\.000Z$/, "") ?? ""
    };
    exports.floatTime = floatTime;
    exports.intTime = intTime;
    exports.timestamp = timestamp;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/schema.js
var require_schema3 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/schema.js"(exports) {
    "use strict";
    var map = require_map(), _null = require_null(), seq = require_seq(), string = require_string(), binary = require_binary(), bool = require_bool2(), float = require_float2(), int = require_int2(), merge = require_merge(), omap = require_omap(), pairs = require_pairs(), set = require_set(), timestamp = require_timestamp(), schema = [
      map.map,
      seq.seq,
      string.string,
      _null.nullTag,
      bool.trueTag,
      bool.falseTag,
      int.intBin,
      int.intOct,
      int.int,
      int.intHex,
      float.floatNaN,
      float.floatExp,
      float.float,
      binary.binary,
      merge.merge,
      omap.omap,
      pairs.pairs,
      set.set,
      timestamp.intTime,
      timestamp.floatTime,
      timestamp.timestamp
    ];
    exports.schema = schema;
  }
});

// node_modules/yaml/dist/schema/tags.js
var require_tags = __commonJS({
  "node_modules/yaml/dist/schema/tags.js"(exports) {
    "use strict";
    var map = require_map(), _null = require_null(), seq = require_seq(), string = require_string(), bool = require_bool(), float = require_float(), int = require_int(), schema = require_schema(), schema$1 = require_schema2(), binary = require_binary(), merge = require_merge(), omap = require_omap(), pairs = require_pairs(), schema$2 = require_schema3(), set = require_set(), timestamp = require_timestamp(), schemas = /* @__PURE__ */ new Map([
      ["core", schema.schema],
      ["failsafe", [map.map, seq.seq, string.string]],
      ["json", schema$1.schema],
      ["yaml11", schema$2.schema],
      ["yaml-1.1", schema$2.schema]
    ]), tagsByName = {
      binary: binary.binary,
      bool: bool.boolTag,
      float: float.float,
      floatExp: float.floatExp,
      floatNaN: float.floatNaN,
      floatTime: timestamp.floatTime,
      int: int.int,
      intHex: int.intHex,
      intOct: int.intOct,
      intTime: timestamp.intTime,
      map: map.map,
      merge: merge.merge,
      null: _null.nullTag,
      omap: omap.omap,
      pairs: pairs.pairs,
      seq: seq.seq,
      set: set.set,
      timestamp: timestamp.timestamp
    }, coreKnownTags = {
      "tag:yaml.org,2002:binary": binary.binary,
      "tag:yaml.org,2002:merge": merge.merge,
      "tag:yaml.org,2002:omap": omap.omap,
      "tag:yaml.org,2002:pairs": pairs.pairs,
      "tag:yaml.org,2002:set": set.set,
      "tag:yaml.org,2002:timestamp": timestamp.timestamp
    };
    function getTags(customTags, schemaName, addMergeTag) {
      let schemaTags = schemas.get(schemaName);
      if (schemaTags && !customTags)
        return addMergeTag && !schemaTags.includes(merge.merge) ? schemaTags.concat(merge.merge) : schemaTags.slice();
      let tags = schemaTags;
      if (!tags)
        if (Array.isArray(customTags))
          tags = [];
        else {
          let keys = Array.from(schemas.keys()).filter((key) => key !== "yaml11").map((key) => JSON.stringify(key)).join(", ");
          throw new Error(`Unknown schema "${schemaName}"; use one of ${keys} or define customTags array`);
        }
      if (Array.isArray(customTags))
        for (let tag of customTags)
          tags = tags.concat(tag);
      else typeof customTags == "function" && (tags = customTags(tags.slice()));
      return addMergeTag && (tags = tags.concat(merge.merge)), tags.reduce((tags2, tag) => {
        let tagObj = typeof tag == "string" ? tagsByName[tag] : tag;
        if (!tagObj) {
          let tagName = JSON.stringify(tag), keys = Object.keys(tagsByName).map((key) => JSON.stringify(key)).join(", ");
          throw new Error(`Unknown custom tag ${tagName}; use one of ${keys}`);
        }
        return tags2.includes(tagObj) || tags2.push(tagObj), tags2;
      }, []);
    }
    exports.coreKnownTags = coreKnownTags;
    exports.getTags = getTags;
  }
});

// node_modules/yaml/dist/schema/Schema.js
var require_Schema = __commonJS({
  "node_modules/yaml/dist/schema/Schema.js"(exports) {
    "use strict";
    var identity = require_identity(), map = require_map(), seq = require_seq(), string = require_string(), tags = require_tags(), sortMapEntriesByKey = (a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0, Schema = class _Schema {
      constructor({ compat, customTags, merge, resolveKnownTags, schema, sortMapEntries, toStringDefaults }) {
        this.compat = Array.isArray(compat) ? tags.getTags(compat, "compat") : compat ? tags.getTags(null, compat) : null, this.name = typeof schema == "string" && schema || "core", this.knownTags = resolveKnownTags ? tags.coreKnownTags : {}, this.tags = tags.getTags(customTags, this.name, merge), this.toStringOptions = toStringDefaults ?? null, Object.defineProperty(this, identity.MAP, { value: map.map }), Object.defineProperty(this, identity.SCALAR, { value: string.string }), Object.defineProperty(this, identity.SEQ, { value: seq.seq }), this.sortMapEntries = typeof sortMapEntries == "function" ? sortMapEntries : sortMapEntries === !0 ? sortMapEntriesByKey : null;
      }
      clone() {
        let copy = Object.create(_Schema.prototype, Object.getOwnPropertyDescriptors(this));
        return copy.tags = this.tags.slice(), copy;
      }
    };
    exports.Schema = Schema;
  }
});

// node_modules/yaml/dist/stringify/stringifyDocument.js
var require_stringifyDocument = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyDocument.js"(exports) {
    "use strict";
    var identity = require_identity(), stringify = require_stringify(), stringifyComment = require_stringifyComment();
    function stringifyDocument(doc, options) {
      let lines = [], hasDirectives = options.directives === !0;
      if (options.directives !== !1 && doc.directives) {
        let dir = doc.directives.toString(doc);
        dir ? (lines.push(dir), hasDirectives = !0) : doc.directives.docStart && (hasDirectives = !0);
      }
      hasDirectives && lines.push("---");
      let ctx = stringify.createStringifyContext(doc, options), { commentString } = ctx.options;
      if (doc.commentBefore) {
        lines.length !== 1 && lines.unshift("");
        let cs = commentString(doc.commentBefore);
        lines.unshift(stringifyComment.indentComment(cs, ""));
      }
      let chompKeep = !1, contentComment = null;
      if (doc.contents) {
        if (identity.isNode(doc.contents)) {
          if (doc.contents.spaceBefore && hasDirectives && lines.push(""), doc.contents.commentBefore) {
            let cs = commentString(doc.contents.commentBefore);
            lines.push(stringifyComment.indentComment(cs, ""));
          }
          ctx.forceBlockIndent = !!doc.comment, contentComment = doc.contents.comment;
        }
        let onChompKeep = contentComment ? void 0 : () => chompKeep = !0, body = stringify.stringify(doc.contents, ctx, () => contentComment = null, onChompKeep);
        contentComment && (body += stringifyComment.lineComment(body, "", commentString(contentComment))), (body[0] === "|" || body[0] === ">") && lines[lines.length - 1] === "---" ? lines[lines.length - 1] = `--- ${body}` : lines.push(body);
      } else
        lines.push(stringify.stringify(doc.contents, ctx));
      if (doc.directives?.docEnd)
        if (doc.comment) {
          let cs = commentString(doc.comment);
          cs.includes(`
`) ? (lines.push("..."), lines.push(stringifyComment.indentComment(cs, ""))) : lines.push(`... ${cs}`);
        } else
          lines.push("...");
      else {
        let dc = doc.comment;
        dc && chompKeep && (dc = dc.replace(/^\n+/, "")), dc && ((!chompKeep || contentComment) && lines[lines.length - 1] !== "" && lines.push(""), lines.push(stringifyComment.indentComment(commentString(dc), "")));
      }
      return lines.join(`
`) + `
`;
    }
    exports.stringifyDocument = stringifyDocument;
  }
});

// node_modules/yaml/dist/doc/Document.js
var require_Document = __commonJS({
  "node_modules/yaml/dist/doc/Document.js"(exports) {
    "use strict";
    var Alias = require_Alias(), Collection = require_Collection(), identity = require_identity(), Pair = require_Pair(), toJS = require_toJS(), Schema = require_Schema(), stringifyDocument = require_stringifyDocument(), anchors = require_anchors(), applyReviver = require_applyReviver(), createNode = require_createNode(), directives = require_directives(), Document = class _Document {
      constructor(value, replacer, options) {
        this.commentBefore = null, this.comment = null, this.errors = [], this.warnings = [], Object.defineProperty(this, identity.NODE_TYPE, { value: identity.DOC });
        let _replacer = null;
        typeof replacer == "function" || Array.isArray(replacer) ? _replacer = replacer : options === void 0 && replacer && (options = replacer, replacer = void 0);
        let opt2 = Object.assign({
          intAsBigInt: !1,
          keepSourceTokens: !1,
          logLevel: "warn",
          prettyErrors: !0,
          strict: !0,
          stringKeys: !1,
          uniqueKeys: !0,
          version: "1.2"
        }, options);
        this.options = opt2;
        let { version } = opt2;
        options?._directives ? (this.directives = options._directives.atDocument(), this.directives.yaml.explicit && (version = this.directives.yaml.version)) : this.directives = new directives.Directives({ version }), this.setSchema(version, options), this.contents = value === void 0 ? null : this.createNode(value, _replacer, options);
      }
      /**
       * Create a deep copy of this Document and its contents.
       *
       * Custom Node values that inherit from `Object` still refer to their original instances.
       */
      clone() {
        let copy = Object.create(_Document.prototype, {
          [identity.NODE_TYPE]: { value: identity.DOC }
        });
        return copy.commentBefore = this.commentBefore, copy.comment = this.comment, copy.errors = this.errors.slice(), copy.warnings = this.warnings.slice(), copy.options = Object.assign({}, this.options), this.directives && (copy.directives = this.directives.clone()), copy.schema = this.schema.clone(), copy.contents = identity.isNode(this.contents) ? this.contents.clone(copy.schema) : this.contents, this.range && (copy.range = this.range.slice()), copy;
      }
      /** Adds a value to the document. */
      add(value) {
        assertCollection(this.contents) && this.contents.add(value);
      }
      /** Adds a value to the document. */
      addIn(path, value) {
        assertCollection(this.contents) && this.contents.addIn(path, value);
      }
      /**
       * Create a new `Alias` node, ensuring that the target `node` has the required anchor.
       *
       * If `node` already has an anchor, `name` is ignored.
       * Otherwise, the `node.anchor` value will be set to `name`,
       * or if an anchor with that name is already present in the document,
       * `name` will be used as a prefix for a new unique anchor.
       * If `name` is undefined, the generated anchor will use 'a' as a prefix.
       */
      createAlias(node, name) {
        if (!node.anchor) {
          let prev = anchors.anchorNames(this);
          node.anchor = // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          !name || prev.has(name) ? anchors.findNewAnchor(name || "a", prev) : name;
        }
        return new Alias.Alias(node.anchor);
      }
      createNode(value, replacer, options) {
        let _replacer;
        if (typeof replacer == "function")
          value = replacer.call({ "": value }, "", value), _replacer = replacer;
        else if (Array.isArray(replacer)) {
          let keyToStr = (v) => typeof v == "number" || v instanceof String || v instanceof Number, asStr = replacer.filter(keyToStr).map(String);
          asStr.length > 0 && (replacer = replacer.concat(asStr)), _replacer = replacer;
        } else options === void 0 && replacer && (options = replacer, replacer = void 0);
        let { aliasDuplicateObjects, anchorPrefix, flow: flow2, keepUndefined, onTagObj, tag } = options ?? {}, { onAnchor, setAnchors, sourceObjects } = anchors.createNodeAnchors(
          this,
          // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          anchorPrefix || "a"
        ), ctx = {
          aliasDuplicateObjects: aliasDuplicateObjects ?? !0,
          keepUndefined: keepUndefined ?? !1,
          onAnchor,
          onTagObj,
          replacer: _replacer,
          schema: this.schema,
          sourceObjects
        }, node = createNode.createNode(value, tag, ctx);
        return flow2 && identity.isCollection(node) && (node.flow = !0), setAnchors(), node;
      }
      /**
       * Convert a key and a value into a `Pair` using the current schema,
       * recursively wrapping all values as `Scalar` or `Collection` nodes.
       */
      createPair(key, value, options = {}) {
        let k = this.createNode(key, null, options), v = this.createNode(value, null, options);
        return new Pair.Pair(k, v);
      }
      /**
       * Removes a value from the document.
       * @returns `true` if the item was found and removed.
       */
      delete(key) {
        return assertCollection(this.contents) ? this.contents.delete(key) : !1;
      }
      /**
       * Removes a value from the document.
       * @returns `true` if the item was found and removed.
       */
      deleteIn(path) {
        return Collection.isEmptyPath(path) ? this.contents == null ? !1 : (this.contents = null, !0) : assertCollection(this.contents) ? this.contents.deleteIn(path) : !1;
      }
      /**
       * Returns item at `key`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      get(key, keepScalar) {
        return identity.isCollection(this.contents) ? this.contents.get(key, keepScalar) : void 0;
      }
      /**
       * Returns item at `path`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      getIn(path, keepScalar) {
        return Collection.isEmptyPath(path) ? !keepScalar && identity.isScalar(this.contents) ? this.contents.value : this.contents : identity.isCollection(this.contents) ? this.contents.getIn(path, keepScalar) : void 0;
      }
      /**
       * Checks if the document includes a value with the key `key`.
       */
      has(key) {
        return identity.isCollection(this.contents) ? this.contents.has(key) : !1;
      }
      /**
       * Checks if the document includes a value at `path`.
       */
      hasIn(path) {
        return Collection.isEmptyPath(path) ? this.contents !== void 0 : identity.isCollection(this.contents) ? this.contents.hasIn(path) : !1;
      }
      /**
       * Sets a value in this document. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      set(key, value) {
        this.contents == null ? this.contents = Collection.collectionFromPath(this.schema, [key], value) : assertCollection(this.contents) && this.contents.set(key, value);
      }
      /**
       * Sets a value in this document. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      setIn(path, value) {
        Collection.isEmptyPath(path) ? this.contents = value : this.contents == null ? this.contents = Collection.collectionFromPath(this.schema, Array.from(path), value) : assertCollection(this.contents) && this.contents.setIn(path, value);
      }
      /**
       * Change the YAML version and schema used by the document.
       * A `null` version disables support for directives, explicit tags, anchors, and aliases.
       * It also requires the `schema` option to be given as a `Schema` instance value.
       *
       * Overrides all previously set schema options.
       */
      setSchema(version, options = {}) {
        typeof version == "number" && (version = String(version));
        let opt2;
        switch (version) {
          case "1.1":
            this.directives ? this.directives.yaml.version = "1.1" : this.directives = new directives.Directives({ version: "1.1" }), opt2 = { resolveKnownTags: !1, schema: "yaml-1.1" };
            break;
          case "1.2":
          case "next":
            this.directives ? this.directives.yaml.version = version : this.directives = new directives.Directives({ version }), opt2 = { resolveKnownTags: !0, schema: "core" };
            break;
          case null:
            this.directives && delete this.directives, opt2 = null;
            break;
          default: {
            let sv = JSON.stringify(version);
            throw new Error(`Expected '1.1', '1.2' or null as first argument, but found: ${sv}`);
          }
        }
        if (options.schema instanceof Object)
          this.schema = options.schema;
        else if (opt2)
          this.schema = new Schema.Schema(Object.assign(opt2, options));
        else
          throw new Error("With a null YAML version, the { schema: Schema } option is required");
      }
      // json & jsonArg are only used from toJSON()
      toJS({ json, jsonArg, mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
        let ctx = {
          anchors: /* @__PURE__ */ new Map(),
          doc: this,
          keep: !json,
          mapAsMap: mapAsMap === !0,
          mapKeyWarned: !1,
          maxAliasCount: typeof maxAliasCount == "number" ? maxAliasCount : 100
        }, res = toJS.toJS(this.contents, jsonArg ?? "", ctx);
        if (typeof onAnchor == "function")
          for (let { count, res: res2 } of ctx.anchors.values())
            onAnchor(res2, count);
        return typeof reviver == "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
      }
      /**
       * A JSON representation of the document `contents`.
       *
       * @param jsonArg Used by `JSON.stringify` to indicate the array index or
       *   property name.
       */
      toJSON(jsonArg, onAnchor) {
        return this.toJS({ json: !0, jsonArg, mapAsMap: !1, onAnchor });
      }
      /** A YAML representation of the document. */
      toString(options = {}) {
        if (this.errors.length > 0)
          throw new Error("Document with errors cannot be stringified");
        if ("indent" in options && (!Number.isInteger(options.indent) || Number(options.indent) <= 0)) {
          let s = JSON.stringify(options.indent);
          throw new Error(`"indent" option must be a positive integer, not ${s}`);
        }
        return stringifyDocument.stringifyDocument(this, options);
      }
    };
    function assertCollection(contents) {
      if (identity.isCollection(contents))
        return !0;
      throw new Error("Expected a YAML collection as document contents");
    }
    exports.Document = Document;
  }
});

// node_modules/yaml/dist/errors.js
var require_errors = __commonJS({
  "node_modules/yaml/dist/errors.js"(exports) {
    "use strict";
    var YAMLError = class extends Error {
      constructor(name, pos, code2, message) {
        super(), this.name = name, this.code = code2, this.message = message, this.pos = pos;
      }
    }, YAMLParseError = class extends YAMLError {
      constructor(pos, code2, message) {
        super("YAMLParseError", pos, code2, message);
      }
    }, YAMLWarning = class extends YAMLError {
      constructor(pos, code2, message) {
        super("YAMLWarning", pos, code2, message);
      }
    }, prettifyError = (src, lc) => (error) => {
      if (error.pos[0] === -1)
        return;
      error.linePos = error.pos.map((pos) => lc.linePos(pos));
      let { line, col } = error.linePos[0];
      error.message += ` at line ${line}, column ${col}`;
      let ci = col - 1, lineStr = src.substring(lc.lineStarts[line - 1], lc.lineStarts[line]).replace(/[\n\r]+$/, "");
      if (ci >= 60 && lineStr.length > 80) {
        let trimStart = Math.min(ci - 39, lineStr.length - 79);
        lineStr = "\u2026" + lineStr.substring(trimStart), ci -= trimStart - 1;
      }
      if (lineStr.length > 80 && (lineStr = lineStr.substring(0, 79) + "\u2026"), line > 1 && /^ *$/.test(lineStr.substring(0, ci))) {
        let prev = src.substring(lc.lineStarts[line - 2], lc.lineStarts[line - 1]);
        prev.length > 80 && (prev = prev.substring(0, 79) + `\u2026
`), lineStr = prev + lineStr;
      }
      if (/[^ ]/.test(lineStr)) {
        let count = 1, end = error.linePos[1];
        end?.line === line && end.col > col && (count = Math.max(1, Math.min(end.col - col, 80 - ci)));
        let pointer = " ".repeat(ci) + "^".repeat(count);
        error.message += `:

${lineStr}
${pointer}
`;
      }
    };
    exports.YAMLError = YAMLError;
    exports.YAMLParseError = YAMLParseError;
    exports.YAMLWarning = YAMLWarning;
    exports.prettifyError = prettifyError;
  }
});

// node_modules/yaml/dist/compose/resolve-props.js
var require_resolve_props = __commonJS({
  "node_modules/yaml/dist/compose/resolve-props.js"(exports) {
    "use strict";
    function resolveProps(tokens, { flow: flow2, indicator, next, offset, onError, parentIndent, startOnNewline }) {
      let spaceBefore = !1, atNewline = startOnNewline, hasSpace = startOnNewline, comment = "", commentSep = "", hasNewline = !1, reqSpace = !1, tab = null, anchor = null, tag = null, newlineAfterProp = null, comma = null, found = null, start = null;
      for (let token of tokens)
        switch (reqSpace && (token.type !== "space" && token.type !== "newline" && token.type !== "comma" && onError(token.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space"), reqSpace = !1), tab && (atNewline && token.type !== "comment" && token.type !== "newline" && onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation"), tab = null), token.type) {
          case "space":
            !flow2 && (indicator !== "doc-start" || next?.type !== "flow-collection") && token.source.includes("	") && (tab = token), hasSpace = !0;
            break;
          case "comment": {
            hasSpace || onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
            let cb = token.source.substring(1) || " ";
            comment ? comment += commentSep + cb : comment = cb, commentSep = "", atNewline = !1;
            break;
          }
          case "newline":
            atNewline ? comment ? comment += token.source : (!found || indicator !== "seq-item-ind") && (spaceBefore = !0) : commentSep += token.source, atNewline = !0, hasNewline = !0, (anchor || tag) && (newlineAfterProp = token), hasSpace = !0;
            break;
          case "anchor":
            anchor && onError(token, "MULTIPLE_ANCHORS", "A node can have at most one anchor"), token.source.endsWith(":") && onError(token.offset + token.source.length - 1, "BAD_ALIAS", "Anchor ending in : is ambiguous", !0), anchor = token, start ?? (start = token.offset), atNewline = !1, hasSpace = !1, reqSpace = !0;
            break;
          case "tag": {
            tag && onError(token, "MULTIPLE_TAGS", "A node can have at most one tag"), tag = token, start ?? (start = token.offset), atNewline = !1, hasSpace = !1, reqSpace = !0;
            break;
          }
          case indicator:
            (anchor || tag) && onError(token, "BAD_PROP_ORDER", `Anchors and tags must be after the ${token.source} indicator`), found && onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.source} in ${flow2 ?? "collection"}`), found = token, atNewline = indicator === "seq-item-ind" || indicator === "explicit-key-ind", hasSpace = !1;
            break;
          case "comma":
            if (flow2) {
              comma && onError(token, "UNEXPECTED_TOKEN", `Unexpected , in ${flow2}`), comma = token, atNewline = !1, hasSpace = !1;
              break;
            }
          // else fallthrough
          default:
            onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.type} token`), atNewline = !1, hasSpace = !1;
        }
      let last = tokens[tokens.length - 1], end = last ? last.offset + last.source.length : offset;
      return reqSpace && next && next.type !== "space" && next.type !== "newline" && next.type !== "comma" && (next.type !== "scalar" || next.source !== "") && onError(next.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space"), tab && (atNewline && tab.indent <= parentIndent || next?.type === "block-map" || next?.type === "block-seq") && onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation"), {
        comma,
        found,
        spaceBefore,
        comment,
        hasNewline,
        anchor,
        tag,
        newlineAfterProp,
        end,
        start: start ?? end
      };
    }
    exports.resolveProps = resolveProps;
  }
});

// node_modules/yaml/dist/compose/util-contains-newline.js
var require_util_contains_newline = __commonJS({
  "node_modules/yaml/dist/compose/util-contains-newline.js"(exports) {
    "use strict";
    function containsNewline(key) {
      if (!key)
        return null;
      switch (key.type) {
        case "alias":
        case "scalar":
        case "double-quoted-scalar":
        case "single-quoted-scalar":
          if (key.source.includes(`
`))
            return !0;
          if (key.end) {
            for (let st of key.end)
              if (st.type === "newline")
                return !0;
          }
          return !1;
        case "flow-collection":
          for (let it of key.items) {
            for (let st of it.start)
              if (st.type === "newline")
                return !0;
            if (it.sep) {
              for (let st of it.sep)
                if (st.type === "newline")
                  return !0;
            }
            if (containsNewline(it.key) || containsNewline(it.value))
              return !0;
          }
          return !1;
        default:
          return !0;
      }
    }
    exports.containsNewline = containsNewline;
  }
});

// node_modules/yaml/dist/compose/util-flow-indent-check.js
var require_util_flow_indent_check = __commonJS({
  "node_modules/yaml/dist/compose/util-flow-indent-check.js"(exports) {
    "use strict";
    var utilContainsNewline = require_util_contains_newline();
    function flowIndentCheck(indent, fc, onError) {
      if (fc?.type === "flow-collection") {
        let end = fc.end[0];
        end.indent === indent && (end.source === "]" || end.source === "}") && utilContainsNewline.containsNewline(fc) && onError(end, "BAD_INDENT", "Flow end indicator should be more indented than parent", !0);
      }
    }
    exports.flowIndentCheck = flowIndentCheck;
  }
});

// node_modules/yaml/dist/compose/util-map-includes.js
var require_util_map_includes = __commonJS({
  "node_modules/yaml/dist/compose/util-map-includes.js"(exports) {
    "use strict";
    var identity = require_identity();
    function mapIncludes(ctx, items, search) {
      let { uniqueKeys } = ctx.options;
      if (uniqueKeys === !1)
        return !1;
      let isEqual = typeof uniqueKeys == "function" ? uniqueKeys : (a, b) => a === b || identity.isScalar(a) && identity.isScalar(b) && a.value === b.value;
      return items.some((pair) => isEqual(pair.key, search));
    }
    exports.mapIncludes = mapIncludes;
  }
});

// node_modules/yaml/dist/compose/resolve-block-map.js
var require_resolve_block_map = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-map.js"(exports) {
    "use strict";
    var Pair = require_Pair(), YAMLMap = require_YAMLMap(), resolveProps = require_resolve_props(), utilContainsNewline = require_util_contains_newline(), utilFlowIndentCheck = require_util_flow_indent_check(), utilMapIncludes = require_util_map_includes(), startColMsg = "All mapping items must start at the same column";
    function resolveBlockMap({ composeNode, composeEmptyNode }, ctx, bm, onError, tag) {
      let NodeClass = tag?.nodeClass ?? YAMLMap.YAMLMap, map = new NodeClass(ctx.schema);
      ctx.atRoot && (ctx.atRoot = !1);
      let offset = bm.offset, commentEnd = null;
      for (let collItem of bm.items) {
        let { start, key, sep, value } = collItem, keyProps = resolveProps.resolveProps(start, {
          indicator: "explicit-key-ind",
          next: key ?? sep?.[0],
          offset,
          onError,
          parentIndent: bm.indent,
          startOnNewline: !0
        }), implicitKey = !keyProps.found;
        if (implicitKey) {
          if (key && (key.type === "block-seq" ? onError(offset, "BLOCK_AS_IMPLICIT_KEY", "A block sequence may not be used as an implicit map key") : "indent" in key && key.indent !== bm.indent && onError(offset, "BAD_INDENT", startColMsg)), !keyProps.anchor && !keyProps.tag && !sep) {
            commentEnd = keyProps.end, keyProps.comment && (map.comment ? map.comment += `
` + keyProps.comment : map.comment = keyProps.comment);
            continue;
          }
          (keyProps.newlineAfterProp || utilContainsNewline.containsNewline(key)) && onError(key ?? start[start.length - 1], "MULTILINE_IMPLICIT_KEY", "Implicit keys need to be on a single line");
        } else keyProps.found?.indent !== bm.indent && onError(offset, "BAD_INDENT", startColMsg);
        ctx.atKey = !0;
        let keyStart = keyProps.end, keyNode = key ? composeNode(ctx, key, keyProps, onError) : composeEmptyNode(ctx, keyStart, start, null, keyProps, onError);
        ctx.schema.compat && utilFlowIndentCheck.flowIndentCheck(bm.indent, key, onError), ctx.atKey = !1, utilMapIncludes.mapIncludes(ctx, map.items, keyNode) && onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
        let valueProps = resolveProps.resolveProps(sep ?? [], {
          indicator: "map-value-ind",
          next: value,
          offset: keyNode.range[2],
          onError,
          parentIndent: bm.indent,
          startOnNewline: !key || key.type === "block-scalar"
        });
        if (offset = valueProps.end, valueProps.found) {
          implicitKey && (value?.type === "block-map" && !valueProps.hasNewline && onError(offset, "BLOCK_AS_IMPLICIT_KEY", "Nested mappings are not allowed in compact mappings"), ctx.options.strict && keyProps.start < valueProps.found.offset - 1024 && onError(keyNode.range, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit block mapping key"));
          let valueNode = value ? composeNode(ctx, value, valueProps, onError) : composeEmptyNode(ctx, offset, sep, null, valueProps, onError);
          ctx.schema.compat && utilFlowIndentCheck.flowIndentCheck(bm.indent, value, onError), offset = valueNode.range[2];
          let pair = new Pair.Pair(keyNode, valueNode);
          ctx.options.keepSourceTokens && (pair.srcToken = collItem), map.items.push(pair);
        } else {
          implicitKey && onError(keyNode.range, "MISSING_CHAR", "Implicit map keys need to be followed by map values"), valueProps.comment && (keyNode.comment ? keyNode.comment += `
` + valueProps.comment : keyNode.comment = valueProps.comment);
          let pair = new Pair.Pair(keyNode);
          ctx.options.keepSourceTokens && (pair.srcToken = collItem), map.items.push(pair);
        }
      }
      return commentEnd && commentEnd < offset && onError(commentEnd, "IMPOSSIBLE", "Map comment with trailing content"), map.range = [bm.offset, offset, commentEnd ?? offset], map;
    }
    exports.resolveBlockMap = resolveBlockMap;
  }
});

// node_modules/yaml/dist/compose/resolve-block-seq.js
var require_resolve_block_seq = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-seq.js"(exports) {
    "use strict";
    var YAMLSeq = require_YAMLSeq(), resolveProps = require_resolve_props(), utilFlowIndentCheck = require_util_flow_indent_check();
    function resolveBlockSeq({ composeNode, composeEmptyNode }, ctx, bs, onError, tag) {
      let NodeClass = tag?.nodeClass ?? YAMLSeq.YAMLSeq, seq = new NodeClass(ctx.schema);
      ctx.atRoot && (ctx.atRoot = !1), ctx.atKey && (ctx.atKey = !1);
      let offset = bs.offset, commentEnd = null;
      for (let { start, value } of bs.items) {
        let props = resolveProps.resolveProps(start, {
          indicator: "seq-item-ind",
          next: value,
          offset,
          onError,
          parentIndent: bs.indent,
          startOnNewline: !0
        });
        if (!props.found)
          if (props.anchor || props.tag || value)
            value?.type === "block-seq" ? onError(props.end, "BAD_INDENT", "All sequence items must start at the same column") : onError(offset, "MISSING_CHAR", "Sequence item without - indicator");
          else {
            commentEnd = props.end, props.comment && (seq.comment = props.comment);
            continue;
          }
        let node = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, start, null, props, onError);
        ctx.schema.compat && utilFlowIndentCheck.flowIndentCheck(bs.indent, value, onError), offset = node.range[2], seq.items.push(node);
      }
      return seq.range = [bs.offset, offset, commentEnd ?? offset], seq;
    }
    exports.resolveBlockSeq = resolveBlockSeq;
  }
});

// node_modules/yaml/dist/compose/resolve-end.js
var require_resolve_end = __commonJS({
  "node_modules/yaml/dist/compose/resolve-end.js"(exports) {
    "use strict";
    function resolveEnd(end, offset, reqSpace, onError) {
      let comment = "";
      if (end) {
        let hasSpace = !1, sep = "";
        for (let token of end) {
          let { source, type } = token;
          switch (type) {
            case "space":
              hasSpace = !0;
              break;
            case "comment": {
              reqSpace && !hasSpace && onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
              let cb = source.substring(1) || " ";
              comment ? comment += sep + cb : comment = cb, sep = "";
              break;
            }
            case "newline":
              comment && (sep += source), hasSpace = !0;
              break;
            default:
              onError(token, "UNEXPECTED_TOKEN", `Unexpected ${type} at node end`);
          }
          offset += source.length;
        }
      }
      return { comment, offset };
    }
    exports.resolveEnd = resolveEnd;
  }
});

// node_modules/yaml/dist/compose/resolve-flow-collection.js
var require_resolve_flow_collection = __commonJS({
  "node_modules/yaml/dist/compose/resolve-flow-collection.js"(exports) {
    "use strict";
    var identity = require_identity(), Pair = require_Pair(), YAMLMap = require_YAMLMap(), YAMLSeq = require_YAMLSeq(), resolveEnd = require_resolve_end(), resolveProps = require_resolve_props(), utilContainsNewline = require_util_contains_newline(), utilMapIncludes = require_util_map_includes(), blockMsg = "Block collections are not allowed within flow collections", isBlock = (token) => token && (token.type === "block-map" || token.type === "block-seq");
    function resolveFlowCollection({ composeNode, composeEmptyNode }, ctx, fc, onError, tag) {
      let isMap2 = fc.start.source === "{", fcName = isMap2 ? "flow map" : "flow sequence", NodeClass = tag?.nodeClass ?? (isMap2 ? YAMLMap.YAMLMap : YAMLSeq.YAMLSeq), coll = new NodeClass(ctx.schema);
      coll.flow = !0;
      let atRoot = ctx.atRoot;
      atRoot && (ctx.atRoot = !1), ctx.atKey && (ctx.atKey = !1);
      let offset = fc.offset + fc.start.source.length;
      for (let i = 0; i < fc.items.length; ++i) {
        let collItem = fc.items[i], { start, key, sep, value } = collItem, props = resolveProps.resolveProps(start, {
          flow: fcName,
          indicator: "explicit-key-ind",
          next: key ?? sep?.[0],
          offset,
          onError,
          parentIndent: fc.indent,
          startOnNewline: !1
        });
        if (!props.found) {
          if (!props.anchor && !props.tag && !sep && !value) {
            i === 0 && props.comma ? onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`) : i < fc.items.length - 1 && onError(props.start, "UNEXPECTED_TOKEN", `Unexpected empty item in ${fcName}`), props.comment && (coll.comment ? coll.comment += `
` + props.comment : coll.comment = props.comment), offset = props.end;
            continue;
          }
          !isMap2 && ctx.options.strict && utilContainsNewline.containsNewline(key) && onError(
            key,
            // checked by containsNewline()
            "MULTILINE_IMPLICIT_KEY",
            "Implicit keys of flow sequence pairs need to be on a single line"
          );
        }
        if (i === 0)
          props.comma && onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
        else if (props.comma || onError(props.start, "MISSING_CHAR", `Missing , between ${fcName} items`), props.comment) {
          let prevItemComment = "";
          loop: for (let st of start)
            switch (st.type) {
              case "comma":
              case "space":
                break;
              case "comment":
                prevItemComment = st.source.substring(1);
                break loop;
              default:
                break loop;
            }
          if (prevItemComment) {
            let prev = coll.items[coll.items.length - 1];
            identity.isPair(prev) && (prev = prev.value ?? prev.key), prev.comment ? prev.comment += `
` + prevItemComment : prev.comment = prevItemComment, props.comment = props.comment.substring(prevItemComment.length + 1);
          }
        }
        if (!isMap2 && !sep && !props.found) {
          let valueNode = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, sep, null, props, onError);
          coll.items.push(valueNode), offset = valueNode.range[2], isBlock(value) && onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
        } else {
          ctx.atKey = !0;
          let keyStart = props.end, keyNode = key ? composeNode(ctx, key, props, onError) : composeEmptyNode(ctx, keyStart, start, null, props, onError);
          isBlock(key) && onError(keyNode.range, "BLOCK_IN_FLOW", blockMsg), ctx.atKey = !1;
          let valueProps = resolveProps.resolveProps(sep ?? [], {
            flow: fcName,
            indicator: "map-value-ind",
            next: value,
            offset: keyNode.range[2],
            onError,
            parentIndent: fc.indent,
            startOnNewline: !1
          });
          if (valueProps.found) {
            if (!isMap2 && !props.found && ctx.options.strict) {
              if (sep)
                for (let st of sep) {
                  if (st === valueProps.found)
                    break;
                  if (st.type === "newline") {
                    onError(st, "MULTILINE_IMPLICIT_KEY", "Implicit keys of flow sequence pairs need to be on a single line");
                    break;
                  }
                }
              props.start < valueProps.found.offset - 1024 && onError(valueProps.found, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit flow sequence key");
            }
          } else value && ("source" in value && value.source?.[0] === ":" ? onError(value, "MISSING_CHAR", `Missing space after : in ${fcName}`) : onError(valueProps.start, "MISSING_CHAR", `Missing , or : between ${fcName} items`));
          let valueNode = value ? composeNode(ctx, value, valueProps, onError) : valueProps.found ? composeEmptyNode(ctx, valueProps.end, sep, null, valueProps, onError) : null;
          valueNode ? isBlock(value) && onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg) : valueProps.comment && (keyNode.comment ? keyNode.comment += `
` + valueProps.comment : keyNode.comment = valueProps.comment);
          let pair = new Pair.Pair(keyNode, valueNode);
          if (ctx.options.keepSourceTokens && (pair.srcToken = collItem), isMap2) {
            let map = coll;
            utilMapIncludes.mapIncludes(ctx, map.items, keyNode) && onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique"), map.items.push(pair);
          } else {
            let map = new YAMLMap.YAMLMap(ctx.schema);
            map.flow = !0, map.items.push(pair);
            let endRange = (valueNode ?? keyNode).range;
            map.range = [keyNode.range[0], endRange[1], endRange[2]], coll.items.push(map);
          }
          offset = valueNode ? valueNode.range[2] : valueProps.end;
        }
      }
      let expectedEnd = isMap2 ? "}" : "]", [ce, ...ee] = fc.end, cePos = offset;
      if (ce?.source === expectedEnd)
        cePos = ce.offset + ce.source.length;
      else {
        let name = fcName[0].toUpperCase() + fcName.substring(1), msg = atRoot ? `${name} must end with a ${expectedEnd}` : `${name} in block collection must be sufficiently indented and end with a ${expectedEnd}`;
        onError(offset, atRoot ? "MISSING_CHAR" : "BAD_INDENT", msg), ce && ce.source.length !== 1 && ee.unshift(ce);
      }
      if (ee.length > 0) {
        let end = resolveEnd.resolveEnd(ee, cePos, ctx.options.strict, onError);
        end.comment && (coll.comment ? coll.comment += `
` + end.comment : coll.comment = end.comment), coll.range = [fc.offset, cePos, end.offset];
      } else
        coll.range = [fc.offset, cePos, cePos];
      return coll;
    }
    exports.resolveFlowCollection = resolveFlowCollection;
  }
});

// node_modules/yaml/dist/compose/compose-collection.js
var require_compose_collection = __commonJS({
  "node_modules/yaml/dist/compose/compose-collection.js"(exports) {
    "use strict";
    var identity = require_identity(), Scalar = require_Scalar(), YAMLMap = require_YAMLMap(), YAMLSeq = require_YAMLSeq(), resolveBlockMap = require_resolve_block_map(), resolveBlockSeq = require_resolve_block_seq(), resolveFlowCollection = require_resolve_flow_collection();
    function resolveCollection(CN, ctx, token, onError, tagName, tag) {
      let coll = token.type === "block-map" ? resolveBlockMap.resolveBlockMap(CN, ctx, token, onError, tag) : token.type === "block-seq" ? resolveBlockSeq.resolveBlockSeq(CN, ctx, token, onError, tag) : resolveFlowCollection.resolveFlowCollection(CN, ctx, token, onError, tag), Coll = coll.constructor;
      return tagName === "!" || tagName === Coll.tagName ? (coll.tag = Coll.tagName, coll) : (tagName && (coll.tag = tagName), coll);
    }
    function composeCollection(CN, ctx, token, props, onError) {
      let tagToken = props.tag, tagName = tagToken ? ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg)) : null;
      if (token.type === "block-seq") {
        let { anchor, newlineAfterProp: nl } = props, lastProp = anchor && tagToken ? anchor.offset > tagToken.offset ? anchor : tagToken : anchor ?? tagToken;
        lastProp && (!nl || nl.offset < lastProp.offset) && onError(lastProp, "MISSING_CHAR", "Missing newline after block sequence props");
      }
      let expType = token.type === "block-map" ? "map" : token.type === "block-seq" ? "seq" : token.start.source === "{" ? "map" : "seq";
      if (!tagToken || !tagName || tagName === "!" || tagName === YAMLMap.YAMLMap.tagName && expType === "map" || tagName === YAMLSeq.YAMLSeq.tagName && expType === "seq")
        return resolveCollection(CN, ctx, token, onError, tagName);
      let tag = ctx.schema.tags.find((t) => t.tag === tagName && t.collection === expType);
      if (!tag) {
        let kt = ctx.schema.knownTags[tagName];
        if (kt?.collection === expType)
          ctx.schema.tags.push(Object.assign({}, kt, { default: !1 })), tag = kt;
        else
          return kt ? onError(tagToken, "BAD_COLLECTION_TYPE", `${kt.tag} used for ${expType} collection, but expects ${kt.collection ?? "scalar"}`, !0) : onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, !0), resolveCollection(CN, ctx, token, onError, tagName);
      }
      let coll = resolveCollection(CN, ctx, token, onError, tagName, tag), res = tag.resolve?.(coll, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg), ctx.options) ?? coll, node = identity.isNode(res) ? res : new Scalar.Scalar(res);
      return node.range = coll.range, node.tag = tagName, tag?.format && (node.format = tag.format), node;
    }
    exports.composeCollection = composeCollection;
  }
});

// node_modules/yaml/dist/compose/resolve-block-scalar.js
var require_resolve_block_scalar = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-scalar.js"(exports) {
    "use strict";
    var Scalar = require_Scalar();
    function resolveBlockScalar(ctx, scalar, onError) {
      let start = scalar.offset, header = parseBlockScalarHeader(scalar, ctx.options.strict, onError);
      if (!header)
        return { value: "", type: null, comment: "", range: [start, start, start] };
      let type = header.mode === ">" ? Scalar.Scalar.BLOCK_FOLDED : Scalar.Scalar.BLOCK_LITERAL, lines = scalar.source ? splitLines(scalar.source) : [], chompStart = lines.length;
      for (let i = lines.length - 1; i >= 0; --i) {
        let content = lines[i][1];
        if (content === "" || content === "\r")
          chompStart = i;
        else
          break;
      }
      if (chompStart === 0) {
        let value2 = header.chomp === "+" && lines.length > 0 ? `
`.repeat(Math.max(1, lines.length - 1)) : "", end2 = start + header.length;
        return scalar.source && (end2 += scalar.source.length), { value: value2, type, comment: header.comment, range: [start, end2, end2] };
      }
      let trimIndent = scalar.indent + header.indent, offset = scalar.offset + header.length, contentStart = 0;
      for (let i = 0; i < chompStart; ++i) {
        let [indent, content] = lines[i];
        if (content === "" || content === "\r")
          header.indent === 0 && indent.length > trimIndent && (trimIndent = indent.length);
        else {
          indent.length < trimIndent && onError(offset + indent.length, "MISSING_CHAR", "Block scalars with more-indented leading empty lines must use an explicit indentation indicator"), header.indent === 0 && (trimIndent = indent.length), contentStart = i, trimIndent === 0 && !ctx.atRoot && onError(offset, "BAD_INDENT", "Block scalar values in collections must be indented");
          break;
        }
        offset += indent.length + content.length + 1;
      }
      for (let i = lines.length - 1; i >= chompStart; --i)
        lines[i][0].length > trimIndent && (chompStart = i + 1);
      let value = "", sep = "", prevMoreIndented = !1;
      for (let i = 0; i < contentStart; ++i)
        value += lines[i][0].slice(trimIndent) + `
`;
      for (let i = contentStart; i < chompStart; ++i) {
        let [indent, content] = lines[i];
        offset += indent.length + content.length + 1;
        let crlf = content[content.length - 1] === "\r";
        if (crlf && (content = content.slice(0, -1)), content && indent.length < trimIndent) {
          let message = `Block scalar lines must not be less indented than their ${header.indent ? "explicit indentation indicator" : "first line"}`;
          onError(offset - content.length - (crlf ? 2 : 1), "BAD_INDENT", message), indent = "";
        }
        type === Scalar.Scalar.BLOCK_LITERAL ? (value += sep + indent.slice(trimIndent) + content, sep = `
`) : indent.length > trimIndent || content[0] === "	" ? (sep === " " ? sep = `
` : !prevMoreIndented && sep === `
` && (sep = `

`), value += sep + indent.slice(trimIndent) + content, sep = `
`, prevMoreIndented = !0) : content === "" ? sep === `
` ? value += `
` : sep = `
` : (value += sep + content, sep = " ", prevMoreIndented = !1);
      }
      switch (header.chomp) {
        case "-":
          break;
        case "+":
          for (let i = chompStart; i < lines.length; ++i)
            value += `
` + lines[i][0].slice(trimIndent);
          value[value.length - 1] !== `
` && (value += `
`);
          break;
        default:
          value += `
`;
      }
      let end = start + header.length + scalar.source.length;
      return { value, type, comment: header.comment, range: [start, end, end] };
    }
    function parseBlockScalarHeader({ offset, props }, strict, onError) {
      if (props[0].type !== "block-scalar-header")
        return onError(props[0], "IMPOSSIBLE", "Block scalar header not found"), null;
      let { source } = props[0], mode = source[0], indent = 0, chomp = "", error = -1;
      for (let i = 1; i < source.length; ++i) {
        let ch = source[i];
        if (!chomp && (ch === "-" || ch === "+"))
          chomp = ch;
        else {
          let n = Number(ch);
          !indent && n ? indent = n : error === -1 && (error = offset + i);
        }
      }
      error !== -1 && onError(error, "UNEXPECTED_TOKEN", `Block scalar header includes extra characters: ${source}`);
      let hasSpace = !1, comment = "", length = source.length;
      for (let i = 1; i < props.length; ++i) {
        let token = props[i];
        switch (token.type) {
          case "space":
            hasSpace = !0;
          // fallthrough
          case "newline":
            length += token.source.length;
            break;
          case "comment":
            strict && !hasSpace && onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters"), length += token.source.length, comment = token.source.substring(1);
            break;
          case "error":
            onError(token, "UNEXPECTED_TOKEN", token.message), length += token.source.length;
            break;
          /* istanbul ignore next should not happen */
          default: {
            let message = `Unexpected token in block scalar header: ${token.type}`;
            onError(token, "UNEXPECTED_TOKEN", message);
            let ts = token.source;
            ts && typeof ts == "string" && (length += ts.length);
          }
        }
      }
      return { mode, indent, chomp, comment, length };
    }
    function splitLines(source) {
      let split = source.split(/\n( *)/), first = split[0], m = first.match(/^( *)/), lines = [m?.[1] ? [m[1], first.slice(m[1].length)] : ["", first]];
      for (let i = 1; i < split.length; i += 2)
        lines.push([split[i], split[i + 1]]);
      return lines;
    }
    exports.resolveBlockScalar = resolveBlockScalar;
  }
});

// node_modules/yaml/dist/compose/resolve-flow-scalar.js
var require_resolve_flow_scalar = __commonJS({
  "node_modules/yaml/dist/compose/resolve-flow-scalar.js"(exports) {
    "use strict";
    var Scalar = require_Scalar(), resolveEnd = require_resolve_end();
    function resolveFlowScalar(scalar, strict, onError) {
      let { offset, type, source, end } = scalar, _type, value, _onError = (rel, code2, msg) => onError(offset + rel, code2, msg);
      switch (type) {
        case "scalar":
          _type = Scalar.Scalar.PLAIN, value = plainValue(source, _onError);
          break;
        case "single-quoted-scalar":
          _type = Scalar.Scalar.QUOTE_SINGLE, value = singleQuotedValue(source, _onError);
          break;
        case "double-quoted-scalar":
          _type = Scalar.Scalar.QUOTE_DOUBLE, value = doubleQuotedValue(source, _onError);
          break;
        /* istanbul ignore next should not happen */
        default:
          return onError(scalar, "UNEXPECTED_TOKEN", `Expected a flow scalar value, but found: ${type}`), {
            value: "",
            type: null,
            comment: "",
            range: [offset, offset + source.length, offset + source.length]
          };
      }
      let valueEnd = offset + source.length, re = resolveEnd.resolveEnd(end, valueEnd, strict, onError);
      return {
        value,
        type: _type,
        comment: re.comment,
        range: [offset, valueEnd, re.offset]
      };
    }
    function plainValue(source, onError) {
      let badChar = "";
      switch (source[0]) {
        /* istanbul ignore next should not happen */
        case "	":
          badChar = "a tab character";
          break;
        case ",":
          badChar = "flow indicator character ,";
          break;
        case "%":
          badChar = "directive indicator character %";
          break;
        case "|":
        case ">": {
          badChar = `block scalar indicator ${source[0]}`;
          break;
        }
        case "@":
        case "`": {
          badChar = `reserved character ${source[0]}`;
          break;
        }
      }
      return badChar && onError(0, "BAD_SCALAR_START", `Plain value cannot start with ${badChar}`), unfoldLines(source);
    }
    function singleQuotedValue(source, onError) {
      return (source[source.length - 1] !== "'" || source.length === 1) && onError(source.length, "MISSING_CHAR", "Missing closing 'quote"), unfoldLines(source.slice(1, -1)).replace(/''/g, "'");
    }
    function unfoldLines(source) {
      let line = /(.*?)\r?\n/sy, match = line.exec(source);
      if (!match)
        return source;
      let trimEnd, trimBoth;
      try {
        trimEnd = new RegExp("(?<![ 	])[ 	]+$"), trimBoth = new RegExp("^[ 	]+|(?<![ 	])[ 	]+$", "g");
      } catch {
        trimEnd = /[ \t]+$/, trimBoth = /^[ \t]+|[ \t]+$/g;
      }
      let res = match[1].replace(trimEnd, ""), sep = " ", pos = line.lastIndex;
      for (; match = line.exec(source); ) {
        let lm = match[1].replace(trimBoth, "");
        lm === "" ? sep === `
` ? res += sep : sep = `
` : (res += sep + lm, sep = " "), pos = line.lastIndex;
      }
      let last = /[ \t]*(.*)/sy;
      return last.lastIndex = pos, match = last.exec(source), res + sep + (match?.[1] ?? "");
    }
    function doubleQuotedValue(source, onError) {
      let res = "";
      for (let i = 1; i < source.length - 1; ++i) {
        let ch = source[i];
        if (!(ch === "\r" && source[i + 1] === `
`))
          if (ch === `
`) {
            let { fold, offset } = foldNewline(source, i);
            res += fold, i = offset;
          } else if (ch === "\\") {
            let next = source[++i], cc = escapeCodes[next];
            if (cc)
              res += cc;
            else if (next === `
`)
              for (next = source[i + 1]; next === " " || next === "	"; )
                next = source[++i + 1];
            else if (next === "\r" && source[i + 1] === `
`)
              for (next = source[++i + 1]; next === " " || next === "	"; )
                next = source[++i + 1];
            else if (next === "x" || next === "u" || next === "U") {
              let length = next === "x" ? 2 : next === "u" ? 4 : 8;
              res += parseCharCode(source, i + 1, length, onError), i += length;
            } else {
              let raw = source.substr(i - 1, 2);
              onError(i - 1, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`), res += raw;
            }
          } else if (ch === " " || ch === "	") {
            let wsStart = i, next = source[i + 1];
            for (; next === " " || next === "	"; )
              next = source[++i + 1];
            next !== `
` && !(next === "\r" && source[i + 2] === `
`) && (res += i > wsStart ? source.slice(wsStart, i + 1) : ch);
          } else
            res += ch;
      }
      return (source[source.length - 1] !== '"' || source.length === 1) && onError(source.length, "MISSING_CHAR", 'Missing closing "quote'), res;
    }
    function foldNewline(source, offset) {
      let fold = "", ch = source[offset + 1];
      for (; (ch === " " || ch === "	" || ch === `
` || ch === "\r") && !(ch === "\r" && source[offset + 2] !== `
`); )
        ch === `
` && (fold += `
`), offset += 1, ch = source[offset + 1];
      return fold || (fold = " "), { fold, offset };
    }
    var escapeCodes = {
      0: "\0",
      // null character
      a: "\x07",
      // bell character
      b: "\b",
      // backspace
      e: "\x1B",
      // escape character
      f: "\f",
      // form feed
      n: `
`,
      // line feed
      r: "\r",
      // carriage return
      t: "	",
      // horizontal tab
      v: "\v",
      // vertical tab
      N: "\x85",
      // Unicode next line
      _: "\xA0",
      // Unicode non-breaking space
      L: "\u2028",
      // Unicode line separator
      P: "\u2029",
      // Unicode paragraph separator
      " ": " ",
      '"': '"',
      "/": "/",
      "\\": "\\",
      "	": "	"
    };
    function parseCharCode(source, offset, length, onError) {
      let cc = source.substr(offset, length), code2 = cc.length === length && /^[0-9a-fA-F]+$/.test(cc) ? parseInt(cc, 16) : NaN;
      try {
        return String.fromCodePoint(code2);
      } catch {
        let raw = source.substr(offset - 2, length + 2);
        return onError(offset - 2, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`), raw;
      }
    }
    exports.resolveFlowScalar = resolveFlowScalar;
  }
});

// node_modules/yaml/dist/compose/compose-scalar.js
var require_compose_scalar = __commonJS({
  "node_modules/yaml/dist/compose/compose-scalar.js"(exports) {
    "use strict";
    var identity = require_identity(), Scalar = require_Scalar(), resolveBlockScalar = require_resolve_block_scalar(), resolveFlowScalar = require_resolve_flow_scalar();
    function composeScalar(ctx, token, tagToken, onError) {
      let { value, type, comment, range } = token.type === "block-scalar" ? resolveBlockScalar.resolveBlockScalar(ctx, token, onError) : resolveFlowScalar.resolveFlowScalar(token, ctx.options.strict, onError), tagName = tagToken ? ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg)) : null, tag;
      ctx.options.stringKeys && ctx.atKey ? tag = ctx.schema[identity.SCALAR] : tagName ? tag = findScalarTagByName(ctx.schema, value, tagName, tagToken, onError) : token.type === "scalar" ? tag = findScalarTagByTest(ctx, value, token, onError) : tag = ctx.schema[identity.SCALAR];
      let scalar;
      try {
        let res = tag.resolve(value, (msg) => onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg), ctx.options);
        scalar = identity.isScalar(res) ? res : new Scalar.Scalar(res);
      } catch (error) {
        let msg = error instanceof Error ? error.message : String(error);
        onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg), scalar = new Scalar.Scalar(value);
      }
      return scalar.range = range, scalar.source = value, type && (scalar.type = type), tagName && (scalar.tag = tagName), tag.format && (scalar.format = tag.format), comment && (scalar.comment = comment), scalar;
    }
    function findScalarTagByName(schema, value, tagName, tagToken, onError) {
      if (tagName === "!")
        return schema[identity.SCALAR];
      let matchWithTest = [];
      for (let tag of schema.tags)
        if (!tag.collection && tag.tag === tagName)
          if (tag.default && tag.test)
            matchWithTest.push(tag);
          else
            return tag;
      for (let tag of matchWithTest)
        if (tag.test?.test(value))
          return tag;
      let kt = schema.knownTags[tagName];
      return kt && !kt.collection ? (schema.tags.push(Object.assign({}, kt, { default: !1, test: void 0 })), kt) : (onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, tagName !== "tag:yaml.org,2002:str"), schema[identity.SCALAR]);
    }
    function findScalarTagByTest({ atKey, directives, schema }, value, token, onError) {
      let tag = schema.tags.find((tag2) => (tag2.default === !0 || atKey && tag2.default === "key") && tag2.test?.test(value)) || schema[identity.SCALAR];
      if (schema.compat) {
        let compat = schema.compat.find((tag2) => tag2.default && tag2.test?.test(value)) ?? schema[identity.SCALAR];
        if (tag.tag !== compat.tag) {
          let ts = directives.tagString(tag.tag), cs = directives.tagString(compat.tag), msg = `Value may be parsed as either ${ts} or ${cs}`;
          onError(token, "TAG_RESOLVE_FAILED", msg, !0);
        }
      }
      return tag;
    }
    exports.composeScalar = composeScalar;
  }
});

// node_modules/yaml/dist/compose/util-empty-scalar-position.js
var require_util_empty_scalar_position = __commonJS({
  "node_modules/yaml/dist/compose/util-empty-scalar-position.js"(exports) {
    "use strict";
    function emptyScalarPosition(offset, before, pos) {
      if (before) {
        pos ?? (pos = before.length);
        for (let i = pos - 1; i >= 0; --i) {
          let st = before[i];
          switch (st.type) {
            case "space":
            case "comment":
            case "newline":
              offset -= st.source.length;
              continue;
          }
          for (st = before[++i]; st?.type === "space"; )
            offset += st.source.length, st = before[++i];
          break;
        }
      }
      return offset;
    }
    exports.emptyScalarPosition = emptyScalarPosition;
  }
});

// node_modules/yaml/dist/compose/compose-node.js
var require_compose_node = __commonJS({
  "node_modules/yaml/dist/compose/compose-node.js"(exports) {
    "use strict";
    var Alias = require_Alias(), identity = require_identity(), composeCollection = require_compose_collection(), composeScalar = require_compose_scalar(), resolveEnd = require_resolve_end(), utilEmptyScalarPosition = require_util_empty_scalar_position(), CN = { composeNode, composeEmptyNode };
    function composeNode(ctx, token, props, onError) {
      let atKey = ctx.atKey, { spaceBefore, comment, anchor, tag } = props, node, isSrcToken = !0;
      switch (token.type) {
        case "alias":
          node = composeAlias(ctx, token, onError), (anchor || tag) && onError(token, "ALIAS_PROPS", "An alias node must not specify any properties");
          break;
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar":
        case "block-scalar":
          node = composeScalar.composeScalar(ctx, token, tag, onError), anchor && (node.anchor = anchor.source.substring(1));
          break;
        case "block-map":
        case "block-seq":
        case "flow-collection":
          try {
            node = composeCollection.composeCollection(CN, ctx, token, props, onError), anchor && (node.anchor = anchor.source.substring(1));
          } catch (error) {
            let message = error instanceof Error ? error.message : String(error);
            onError(token, "RESOURCE_EXHAUSTION", message);
          }
          break;
        default: {
          let message = token.type === "error" ? token.message : `Unsupported token (type: ${token.type})`;
          onError(token, "UNEXPECTED_TOKEN", message), isSrcToken = !1;
        }
      }
      return node ?? (node = composeEmptyNode(ctx, token.offset, void 0, null, props, onError)), anchor && node.anchor === "" && onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string"), atKey && ctx.options.stringKeys && (!identity.isScalar(node) || typeof node.value != "string" || node.tag && node.tag !== "tag:yaml.org,2002:str") && onError(tag ?? token, "NON_STRING_KEY", "With stringKeys, all keys must be strings"), spaceBefore && (node.spaceBefore = !0), comment && (token.type === "scalar" && token.source === "" ? node.comment = comment : node.commentBefore = comment), ctx.options.keepSourceTokens && isSrcToken && (node.srcToken = token), node;
    }
    function composeEmptyNode(ctx, offset, before, pos, { spaceBefore, comment, anchor, tag, end }, onError) {
      let token = {
        type: "scalar",
        offset: utilEmptyScalarPosition.emptyScalarPosition(offset, before, pos),
        indent: -1,
        source: ""
      }, node = composeScalar.composeScalar(ctx, token, tag, onError);
      return anchor && (node.anchor = anchor.source.substring(1), node.anchor === "" && onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string")), spaceBefore && (node.spaceBefore = !0), comment && (node.comment = comment, node.range[2] = end), node;
    }
    function composeAlias({ options }, { offset, source, end }, onError) {
      let alias = new Alias.Alias(source.substring(1));
      alias.source === "" && onError(offset, "BAD_ALIAS", "Alias cannot be an empty string"), alias.source.endsWith(":") && onError(offset + source.length - 1, "BAD_ALIAS", "Alias ending in : is ambiguous", !0);
      let valueEnd = offset + source.length, re = resolveEnd.resolveEnd(end, valueEnd, options.strict, onError);
      return alias.range = [offset, valueEnd, re.offset], re.comment && (alias.comment = re.comment), alias;
    }
    exports.composeEmptyNode = composeEmptyNode;
    exports.composeNode = composeNode;
  }
});

// node_modules/yaml/dist/compose/compose-doc.js
var require_compose_doc = __commonJS({
  "node_modules/yaml/dist/compose/compose-doc.js"(exports) {
    "use strict";
    var Document = require_Document(), composeNode = require_compose_node(), resolveEnd = require_resolve_end(), resolveProps = require_resolve_props();
    function composeDoc(options, directives, { offset, start, value, end }, onError) {
      let opts = Object.assign({ _directives: directives }, options), doc = new Document.Document(void 0, opts), ctx = {
        atKey: !1,
        atRoot: !0,
        directives: doc.directives,
        options: doc.options,
        schema: doc.schema
      }, props = resolveProps.resolveProps(start, {
        indicator: "doc-start",
        next: value ?? end?.[0],
        offset,
        onError,
        parentIndent: 0,
        startOnNewline: !0
      });
      props.found && (doc.directives.docStart = !0, value && (value.type === "block-map" || value.type === "block-seq") && !props.hasNewline && onError(props.end, "MISSING_CHAR", "Block collection cannot start on same line with directives-end marker")), doc.contents = value ? composeNode.composeNode(ctx, value, props, onError) : composeNode.composeEmptyNode(ctx, props.end, start, null, props, onError);
      let contentEnd = doc.contents.range[2], re = resolveEnd.resolveEnd(end, contentEnd, !1, onError);
      return re.comment && (doc.comment = re.comment), doc.range = [offset, contentEnd, re.offset], doc;
    }
    exports.composeDoc = composeDoc;
  }
});

// node_modules/yaml/dist/compose/composer.js
var require_composer = __commonJS({
  "node_modules/yaml/dist/compose/composer.js"(exports) {
    "use strict";
    var node_process = __require("process"), directives = require_directives(), Document = require_Document(), errors = require_errors(), identity = require_identity(), composeDoc = require_compose_doc(), resolveEnd = require_resolve_end();
    function getErrorPos(src) {
      if (typeof src == "number")
        return [src, src + 1];
      if (Array.isArray(src))
        return src.length === 2 ? src : [src[0], src[1]];
      let { offset, source } = src;
      return [offset, offset + (typeof source == "string" ? source.length : 1)];
    }
    function parsePrelude(prelude) {
      let comment = "", atComment = !1, afterEmptyLine = !1;
      for (let i = 0; i < prelude.length; ++i) {
        let source = prelude[i];
        switch (source[0]) {
          case "#":
            comment += (comment === "" ? "" : afterEmptyLine ? `

` : `
`) + (source.substring(1) || " "), atComment = !0, afterEmptyLine = !1;
            break;
          case "%":
            prelude[i + 1]?.[0] !== "#" && (i += 1), atComment = !1;
            break;
          default:
            atComment || (afterEmptyLine = !0), atComment = !1;
        }
      }
      return { comment, afterEmptyLine };
    }
    var Composer = class {
      constructor(options = {}) {
        this.doc = null, this.atDirectives = !1, this.prelude = [], this.errors = [], this.warnings = [], this.onError = (source, code2, message, warning) => {
          let pos = getErrorPos(source);
          warning ? this.warnings.push(new errors.YAMLWarning(pos, code2, message)) : this.errors.push(new errors.YAMLParseError(pos, code2, message));
        }, this.directives = new directives.Directives({ version: options.version || "1.2" }), this.options = options;
      }
      decorate(doc, afterDoc) {
        let { comment, afterEmptyLine } = parsePrelude(this.prelude);
        if (comment) {
          let dc = doc.contents;
          if (afterDoc)
            doc.comment = doc.comment ? `${doc.comment}
${comment}` : comment;
          else if (afterEmptyLine || doc.directives.docStart || !dc)
            doc.commentBefore = comment;
          else if (identity.isCollection(dc) && !dc.flow && dc.items.length > 0) {
            let it = dc.items[0];
            identity.isPair(it) && (it = it.key);
            let cb = it.commentBefore;
            it.commentBefore = cb ? `${comment}
${cb}` : comment;
          } else {
            let cb = dc.commentBefore;
            dc.commentBefore = cb ? `${comment}
${cb}` : comment;
          }
        }
        if (afterDoc) {
          for (let i = 0; i < this.errors.length; ++i)
            doc.errors.push(this.errors[i]);
          for (let i = 0; i < this.warnings.length; ++i)
            doc.warnings.push(this.warnings[i]);
        } else
          doc.errors = this.errors, doc.warnings = this.warnings;
        this.prelude = [], this.errors = [], this.warnings = [];
      }
      /**
       * Current stream status information.
       *
       * Mostly useful at the end of input for an empty stream.
       */
      streamInfo() {
        return {
          comment: parsePrelude(this.prelude).comment,
          directives: this.directives,
          errors: this.errors,
          warnings: this.warnings
        };
      }
      /**
       * Compose tokens into documents.
       *
       * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
       * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
       */
      *compose(tokens, forceDoc = !1, endOffset = -1) {
        for (let token of tokens)
          yield* this.next(token);
        yield* this.end(forceDoc, endOffset);
      }
      /** Advance the composer by one CST token. */
      *next(token) {
        switch (node_process.env.LOG_STREAM && console.dir(token, { depth: null }), token.type) {
          case "directive":
            this.directives.add(token.source, (offset, message, warning) => {
              let pos = getErrorPos(token);
              pos[0] += offset, this.onError(pos, "BAD_DIRECTIVE", message, warning);
            }), this.prelude.push(token.source), this.atDirectives = !0;
            break;
          case "document": {
            let doc = composeDoc.composeDoc(this.options, this.directives, token, this.onError);
            this.atDirectives && !doc.directives.docStart && this.onError(token, "MISSING_CHAR", "Missing directives-end/doc-start indicator line"), this.decorate(doc, !1), this.doc && (yield this.doc), this.doc = doc, this.atDirectives = !1;
            break;
          }
          case "byte-order-mark":
          case "space":
            break;
          case "comment":
          case "newline":
            this.prelude.push(token.source);
            break;
          case "error": {
            let msg = token.source ? `${token.message}: ${JSON.stringify(token.source)}` : token.message, error = new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg);
            this.atDirectives || !this.doc ? this.errors.push(error) : this.doc.errors.push(error);
            break;
          }
          case "doc-end": {
            if (!this.doc) {
              let msg = "Unexpected doc-end without preceding document";
              this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg));
              break;
            }
            this.doc.directives.docEnd = !0;
            let end = resolveEnd.resolveEnd(token.end, token.offset + token.source.length, this.doc.options.strict, this.onError);
            if (this.decorate(this.doc, !0), end.comment) {
              let dc = this.doc.comment;
              this.doc.comment = dc ? `${dc}
${end.comment}` : end.comment;
            }
            this.doc.range[2] = end.offset;
            break;
          }
          default:
            this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", `Unsupported token ${token.type}`));
        }
      }
      /**
       * Call at end of input to yield any remaining document.
       *
       * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
       * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
       */
      *end(forceDoc = !1, endOffset = -1) {
        if (this.doc)
          this.decorate(this.doc, !0), yield this.doc, this.doc = null;
        else if (forceDoc) {
          let opts = Object.assign({ _directives: this.directives }, this.options), doc = new Document.Document(void 0, opts);
          this.atDirectives && this.onError(endOffset, "MISSING_CHAR", "Missing directives-end indicator line"), doc.range = [0, endOffset, endOffset], this.decorate(doc, !1), yield doc;
        }
      }
    };
    exports.Composer = Composer;
  }
});

// node_modules/yaml/dist/parse/cst-scalar.js
var require_cst_scalar = __commonJS({
  "node_modules/yaml/dist/parse/cst-scalar.js"(exports) {
    "use strict";
    var resolveBlockScalar = require_resolve_block_scalar(), resolveFlowScalar = require_resolve_flow_scalar(), errors = require_errors(), stringifyString = require_stringifyString();
    function resolveAsScalar(token, strict = !0, onError) {
      if (token) {
        let _onError = (pos, code2, message) => {
          let offset = typeof pos == "number" ? pos : Array.isArray(pos) ? pos[0] : pos.offset;
          if (onError)
            onError(offset, code2, message);
          else
            throw new errors.YAMLParseError([offset, offset + 1], code2, message);
        };
        switch (token.type) {
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return resolveFlowScalar.resolveFlowScalar(token, strict, _onError);
          case "block-scalar":
            return resolveBlockScalar.resolveBlockScalar({ options: { strict } }, token, _onError);
        }
      }
      return null;
    }
    function createScalarToken(value, context) {
      let { implicitKey = !1, indent, inFlow = !1, offset = -1, type = "PLAIN" } = context, source = stringifyString.stringifyString({ type, value }, {
        implicitKey,
        indent: indent > 0 ? " ".repeat(indent) : "",
        inFlow,
        options: { blockQuote: !0, lineWidth: -1 }
      }), end = context.end ?? [
        { type: "newline", offset: -1, indent, source: `
` }
      ];
      switch (source[0]) {
        case "|":
        case ">": {
          let he = source.indexOf(`
`), head = source.substring(0, he), body = source.substring(he + 1) + `
`, props = [
            { type: "block-scalar-header", offset, indent, source: head }
          ];
          return addEndtoBlockProps(props, end) || props.push({ type: "newline", offset: -1, indent, source: `
` }), { type: "block-scalar", offset, indent, props, source: body };
        }
        case '"':
          return { type: "double-quoted-scalar", offset, indent, source, end };
        case "'":
          return { type: "single-quoted-scalar", offset, indent, source, end };
        default:
          return { type: "scalar", offset, indent, source, end };
      }
    }
    function setScalarValue(token, value, context = {}) {
      let { afterKey = !1, implicitKey = !1, inFlow = !1, type } = context, indent = "indent" in token ? token.indent : null;
      if (afterKey && typeof indent == "number" && (indent += 2), !type)
        switch (token.type) {
          case "single-quoted-scalar":
            type = "QUOTE_SINGLE";
            break;
          case "double-quoted-scalar":
            type = "QUOTE_DOUBLE";
            break;
          case "block-scalar": {
            let header = token.props[0];
            if (header.type !== "block-scalar-header")
              throw new Error("Invalid block scalar header");
            type = header.source[0] === ">" ? "BLOCK_FOLDED" : "BLOCK_LITERAL";
            break;
          }
          default:
            type = "PLAIN";
        }
      let source = stringifyString.stringifyString({ type, value }, {
        implicitKey: implicitKey || indent === null,
        indent: indent !== null && indent > 0 ? " ".repeat(indent) : "",
        inFlow,
        options: { blockQuote: !0, lineWidth: -1 }
      });
      switch (source[0]) {
        case "|":
        case ">":
          setBlockScalarValue(token, source);
          break;
        case '"':
          setFlowScalarValue(token, source, "double-quoted-scalar");
          break;
        case "'":
          setFlowScalarValue(token, source, "single-quoted-scalar");
          break;
        default:
          setFlowScalarValue(token, source, "scalar");
      }
    }
    function setBlockScalarValue(token, source) {
      let he = source.indexOf(`
`), head = source.substring(0, he), body = source.substring(he + 1) + `
`;
      if (token.type === "block-scalar") {
        let header = token.props[0];
        if (header.type !== "block-scalar-header")
          throw new Error("Invalid block scalar header");
        header.source = head, token.source = body;
      } else {
        let { offset } = token, indent = "indent" in token ? token.indent : -1, props = [
          { type: "block-scalar-header", offset, indent, source: head }
        ];
        addEndtoBlockProps(props, "end" in token ? token.end : void 0) || props.push({ type: "newline", offset: -1, indent, source: `
` });
        for (let key of Object.keys(token))
          key !== "type" && key !== "offset" && delete token[key];
        Object.assign(token, { type: "block-scalar", indent, props, source: body });
      }
    }
    function addEndtoBlockProps(props, end) {
      if (end)
        for (let st of end)
          switch (st.type) {
            case "space":
            case "comment":
              props.push(st);
              break;
            case "newline":
              return props.push(st), !0;
          }
      return !1;
    }
    function setFlowScalarValue(token, source, type) {
      switch (token.type) {
        case "scalar":
        case "double-quoted-scalar":
        case "single-quoted-scalar":
          token.type = type, token.source = source;
          break;
        case "block-scalar": {
          let end = token.props.slice(1), oa = source.length;
          token.props[0].type === "block-scalar-header" && (oa -= token.props[0].source.length);
          for (let tok of end)
            tok.offset += oa;
          delete token.props, Object.assign(token, { type, source, end });
          break;
        }
        case "block-map":
        case "block-seq": {
          let nl = { type: "newline", offset: token.offset + source.length, indent: token.indent, source: `
` };
          delete token.items, Object.assign(token, { type, source, end: [nl] });
          break;
        }
        default: {
          let indent = "indent" in token ? token.indent : -1, end = "end" in token && Array.isArray(token.end) ? token.end.filter((st) => st.type === "space" || st.type === "comment" || st.type === "newline") : [];
          for (let key of Object.keys(token))
            key !== "type" && key !== "offset" && delete token[key];
          Object.assign(token, { type, indent, source, end });
        }
      }
    }
    exports.createScalarToken = createScalarToken;
    exports.resolveAsScalar = resolveAsScalar;
    exports.setScalarValue = setScalarValue;
  }
});

// node_modules/yaml/dist/parse/cst-stringify.js
var require_cst_stringify = __commonJS({
  "node_modules/yaml/dist/parse/cst-stringify.js"(exports) {
    "use strict";
    var stringify = (cst) => "type" in cst ? stringifyToken(cst) : stringifyItem(cst);
    function stringifyToken(token) {
      switch (token.type) {
        case "block-scalar": {
          let res = "";
          for (let tok of token.props)
            res += stringifyToken(tok);
          return res + token.source;
        }
        case "block-map":
        case "block-seq": {
          let res = "";
          for (let item of token.items)
            res += stringifyItem(item);
          return res;
        }
        case "flow-collection": {
          let res = token.start.source;
          for (let item of token.items)
            res += stringifyItem(item);
          for (let st of token.end)
            res += st.source;
          return res;
        }
        case "document": {
          let res = stringifyItem(token);
          if (token.end)
            for (let st of token.end)
              res += st.source;
          return res;
        }
        default: {
          let res = token.source;
          if ("end" in token && token.end)
            for (let st of token.end)
              res += st.source;
          return res;
        }
      }
    }
    function stringifyItem({ start, key, sep, value }) {
      let res = "";
      for (let st of start)
        res += st.source;
      if (key && (res += stringifyToken(key)), sep)
        for (let st of sep)
          res += st.source;
      return value && (res += stringifyToken(value)), res;
    }
    exports.stringify = stringify;
  }
});

// node_modules/yaml/dist/parse/cst-visit.js
var require_cst_visit = __commonJS({
  "node_modules/yaml/dist/parse/cst-visit.js"(exports) {
    "use strict";
    var BREAK = /* @__PURE__ */ Symbol("break visit"), SKIP2 = /* @__PURE__ */ Symbol("skip children"), REMOVE = /* @__PURE__ */ Symbol("remove item");
    function visit(cst, visitor) {
      "type" in cst && cst.type === "document" && (cst = { start: cst.start, value: cst.value }), _visit(Object.freeze([]), cst, visitor);
    }
    visit.BREAK = BREAK;
    visit.SKIP = SKIP2;
    visit.REMOVE = REMOVE;
    visit.itemAtPath = (cst, path) => {
      let item = cst;
      for (let [field, index] of path) {
        let tok = item?.[field];
        if (tok && "items" in tok)
          item = tok.items[index];
        else
          return;
      }
      return item;
    };
    visit.parentCollection = (cst, path) => {
      let parent = visit.itemAtPath(cst, path.slice(0, -1)), field = path[path.length - 1][0], coll = parent?.[field];
      if (coll && "items" in coll)
        return coll;
      throw new Error("Parent collection not found");
    };
    function _visit(path, item, visitor) {
      let ctrl = visitor(item, path);
      if (typeof ctrl == "symbol")
        return ctrl;
      for (let field of ["key", "value"]) {
        let token = item[field];
        if (token && "items" in token) {
          for (let i = 0; i < token.items.length; ++i) {
            let ci = _visit(Object.freeze(path.concat([[field, i]])), token.items[i], visitor);
            if (typeof ci == "number")
              i = ci - 1;
            else {
              if (ci === BREAK)
                return BREAK;
              ci === REMOVE && (token.items.splice(i, 1), i -= 1);
            }
          }
          typeof ctrl == "function" && field === "key" && (ctrl = ctrl(item, path));
        }
      }
      return typeof ctrl == "function" ? ctrl(item, path) : ctrl;
    }
    exports.visit = visit;
  }
});

// node_modules/yaml/dist/parse/cst.js
var require_cst = __commonJS({
  "node_modules/yaml/dist/parse/cst.js"(exports) {
    "use strict";
    var cstScalar = require_cst_scalar(), cstStringify = require_cst_stringify(), cstVisit = require_cst_visit(), BOM = "\uFEFF", DOCUMENT = "", FLOW_END = "", SCALAR = "", isCollection = (token) => !!token && "items" in token, isScalar2 = (token) => !!token && (token.type === "scalar" || token.type === "single-quoted-scalar" || token.type === "double-quoted-scalar" || token.type === "block-scalar");
    function prettyToken(token) {
      switch (token) {
        case BOM:
          return "<BOM>";
        case DOCUMENT:
          return "<DOC>";
        case FLOW_END:
          return "<FLOW_END>";
        case SCALAR:
          return "<SCALAR>";
        default:
          return JSON.stringify(token);
      }
    }
    function tokenType(source) {
      switch (source) {
        case BOM:
          return "byte-order-mark";
        case DOCUMENT:
          return "doc-mode";
        case FLOW_END:
          return "flow-error-end";
        case SCALAR:
          return "scalar";
        case "---":
          return "doc-start";
        case "...":
          return "doc-end";
        case "":
        case `
`:
        case `\r
`:
          return "newline";
        case "-":
          return "seq-item-ind";
        case "?":
          return "explicit-key-ind";
        case ":":
          return "map-value-ind";
        case "{":
          return "flow-map-start";
        case "}":
          return "flow-map-end";
        case "[":
          return "flow-seq-start";
        case "]":
          return "flow-seq-end";
        case ",":
          return "comma";
      }
      switch (source[0]) {
        case " ":
        case "	":
          return "space";
        case "#":
          return "comment";
        case "%":
          return "directive-line";
        case "*":
          return "alias";
        case "&":
          return "anchor";
        case "!":
          return "tag";
        case "'":
          return "single-quoted-scalar";
        case '"':
          return "double-quoted-scalar";
        case "|":
        case ">":
          return "block-scalar-header";
      }
      return null;
    }
    exports.createScalarToken = cstScalar.createScalarToken;
    exports.resolveAsScalar = cstScalar.resolveAsScalar;
    exports.setScalarValue = cstScalar.setScalarValue;
    exports.stringify = cstStringify.stringify;
    exports.visit = cstVisit.visit;
    exports.BOM = BOM;
    exports.DOCUMENT = DOCUMENT;
    exports.FLOW_END = FLOW_END;
    exports.SCALAR = SCALAR;
    exports.isCollection = isCollection;
    exports.isScalar = isScalar2;
    exports.prettyToken = prettyToken;
    exports.tokenType = tokenType;
  }
});

// node_modules/yaml/dist/parse/lexer.js
var require_lexer = __commonJS({
  "node_modules/yaml/dist/parse/lexer.js"(exports) {
    "use strict";
    var cst = require_cst();
    function isEmpty(ch) {
      switch (ch) {
        case void 0:
        case " ":
        case `
`:
        case "\r":
        case "	":
          return !0;
        default:
          return !1;
      }
    }
    var hexDigits = new Set("0123456789ABCDEFabcdef"), tagChars = new Set("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-#;/?:@&=+$_.!~*'()"), flowIndicatorChars = new Set(",[]{}"), invalidAnchorChars = new Set(` ,[]{}
\r	`), isNotAnchorChar = (ch) => !ch || invalidAnchorChars.has(ch), Lexer = class {
      constructor() {
        this.atEnd = !1, this.blockScalarIndent = -1, this.blockScalarKeep = !1, this.buffer = "", this.flowKey = !1, this.flowLevel = 0, this.indentNext = 0, this.indentValue = 0, this.lineEndPos = null, this.next = null, this.pos = 0;
      }
      /**
       * Generate YAML tokens from the `source` string. If `incomplete`,
       * a part of the last line may be left as a buffer for the next call.
       *
       * @returns A generator of lexical tokens
       */
      *lex(source, incomplete = !1) {
        if (source) {
          if (typeof source != "string")
            throw TypeError("source is not a string");
          this.buffer = this.buffer ? this.buffer + source : source, this.lineEndPos = null;
        }
        this.atEnd = !incomplete;
        let next = this.next ?? "stream";
        for (; next && (incomplete || this.hasChars(1)); )
          next = yield* this.parseNext(next);
      }
      atLineEnd() {
        let i = this.pos, ch = this.buffer[i];
        for (; ch === " " || ch === "	"; )
          ch = this.buffer[++i];
        return !ch || ch === "#" || ch === `
` ? !0 : ch === "\r" ? this.buffer[i + 1] === `
` : !1;
      }
      charAt(n) {
        return this.buffer[this.pos + n];
      }
      continueScalar(offset) {
        let ch = this.buffer[offset];
        if (this.indentNext > 0) {
          let indent = 0;
          for (; ch === " "; )
            ch = this.buffer[++indent + offset];
          if (ch === "\r") {
            let next = this.buffer[indent + offset + 1];
            if (next === `
` || !next && !this.atEnd)
              return offset + indent + 1;
          }
          return ch === `
` || indent >= this.indentNext || !ch && !this.atEnd ? offset + indent : -1;
        }
        if (ch === "-" || ch === ".") {
          let dt = this.buffer.substr(offset, 3);
          if ((dt === "---" || dt === "...") && isEmpty(this.buffer[offset + 3]))
            return -1;
        }
        return offset;
      }
      getLine() {
        let end = this.lineEndPos;
        return (typeof end != "number" || end !== -1 && end < this.pos) && (end = this.buffer.indexOf(`
`, this.pos), this.lineEndPos = end), end === -1 ? this.atEnd ? this.buffer.substring(this.pos) : null : (this.buffer[end - 1] === "\r" && (end -= 1), this.buffer.substring(this.pos, end));
      }
      hasChars(n) {
        return this.pos + n <= this.buffer.length;
      }
      setNext(state) {
        return this.buffer = this.buffer.substring(this.pos), this.pos = 0, this.lineEndPos = null, this.next = state, null;
      }
      peek(n) {
        return this.buffer.substr(this.pos, n);
      }
      *parseNext(next) {
        switch (next) {
          case "stream":
            return yield* this.parseStream();
          case "line-start":
            return yield* this.parseLineStart();
          case "block-start":
            return yield* this.parseBlockStart();
          case "doc":
            return yield* this.parseDocument();
          case "flow":
            return yield* this.parseFlowCollection();
          case "quoted-scalar":
            return yield* this.parseQuotedScalar();
          case "block-scalar":
            return yield* this.parseBlockScalar();
          case "plain-scalar":
            return yield* this.parsePlainScalar();
        }
      }
      *parseStream() {
        let line = this.getLine();
        if (line === null)
          return this.setNext("stream");
        if (line[0] === cst.BOM && (yield* this.pushCount(1), line = line.substring(1)), line[0] === "%") {
          let dirEnd = line.length, cs = line.indexOf("#");
          for (; cs !== -1; ) {
            let ch = line[cs - 1];
            if (ch === " " || ch === "	") {
              dirEnd = cs - 1;
              break;
            } else
              cs = line.indexOf("#", cs + 1);
          }
          for (; ; ) {
            let ch = line[dirEnd - 1];
            if (ch === " " || ch === "	")
              dirEnd -= 1;
            else
              break;
          }
          let n = (yield* this.pushCount(dirEnd)) + (yield* this.pushSpaces(!0));
          return yield* this.pushCount(line.length - n), this.pushNewline(), "stream";
        }
        if (this.atLineEnd()) {
          let sp = yield* this.pushSpaces(!0);
          return yield* this.pushCount(line.length - sp), yield* this.pushNewline(), "stream";
        }
        return yield cst.DOCUMENT, yield* this.parseLineStart();
      }
      *parseLineStart() {
        let ch = this.charAt(0);
        if (!ch && !this.atEnd)
          return this.setNext("line-start");
        if (ch === "-" || ch === ".") {
          if (!this.atEnd && !this.hasChars(4))
            return this.setNext("line-start");
          let s = this.peek(3);
          if ((s === "---" || s === "...") && isEmpty(this.charAt(3)))
            return yield* this.pushCount(3), this.indentValue = 0, this.indentNext = 0, s === "---" ? "doc" : "stream";
        }
        return this.indentValue = yield* this.pushSpaces(!1), this.indentNext > this.indentValue && !isEmpty(this.charAt(1)) && (this.indentNext = this.indentValue), yield* this.parseBlockStart();
      }
      *parseBlockStart() {
        let [ch0, ch1] = this.peek(2);
        if (!ch1 && !this.atEnd)
          return this.setNext("block-start");
        if ((ch0 === "-" || ch0 === "?" || ch0 === ":") && isEmpty(ch1)) {
          let n = (yield* this.pushCount(1)) + (yield* this.pushSpaces(!0));
          return this.indentNext = this.indentValue + 1, this.indentValue += n, "block-start";
        }
        return "doc";
      }
      *parseDocument() {
        yield* this.pushSpaces(!0);
        let line = this.getLine();
        if (line === null)
          return this.setNext("doc");
        let n = yield* this.pushIndicators();
        switch (line[n]) {
          case "#":
            yield* this.pushCount(line.length - n);
          // fallthrough
          case void 0:
            return yield* this.pushNewline(), yield* this.parseLineStart();
          case "{":
          case "[":
            return yield* this.pushCount(1), this.flowKey = !1, this.flowLevel = 1, "flow";
          case "}":
          case "]":
            return yield* this.pushCount(1), "doc";
          case "*":
            return yield* this.pushUntil(isNotAnchorChar), "doc";
          case '"':
          case "'":
            return yield* this.parseQuotedScalar();
          case "|":
          case ">":
            return n += yield* this.parseBlockScalarHeader(), n += yield* this.pushSpaces(!0), yield* this.pushCount(line.length - n), yield* this.pushNewline(), yield* this.parseBlockScalar();
          default:
            return yield* this.parsePlainScalar();
        }
      }
      *parseFlowCollection() {
        let nl, sp, indent = -1;
        do
          nl = yield* this.pushNewline(), nl > 0 ? (sp = yield* this.pushSpaces(!1), this.indentValue = indent = sp) : sp = 0, sp += yield* this.pushSpaces(!0);
        while (nl + sp > 0);
        let line = this.getLine();
        if (line === null)
          return this.setNext("flow");
        if ((indent !== -1 && indent < this.indentNext && line[0] !== "#" || indent === 0 && (line.startsWith("---") || line.startsWith("...")) && isEmpty(line[3])) && !(indent === this.indentNext - 1 && this.flowLevel === 1 && (line[0] === "]" || line[0] === "}")))
          return this.flowLevel = 0, yield cst.FLOW_END, yield* this.parseLineStart();
        let n = 0;
        for (; line[n] === ","; )
          n += yield* this.pushCount(1), n += yield* this.pushSpaces(!0), this.flowKey = !1;
        switch (n += yield* this.pushIndicators(), line[n]) {
          case void 0:
            return "flow";
          case "#":
            return yield* this.pushCount(line.length - n), "flow";
          case "{":
          case "[":
            return yield* this.pushCount(1), this.flowKey = !1, this.flowLevel += 1, "flow";
          case "}":
          case "]":
            return yield* this.pushCount(1), this.flowKey = !0, this.flowLevel -= 1, this.flowLevel ? "flow" : "doc";
          case "*":
            return yield* this.pushUntil(isNotAnchorChar), "flow";
          case '"':
          case "'":
            return this.flowKey = !0, yield* this.parseQuotedScalar();
          case ":": {
            let next = this.charAt(1);
            if (this.flowKey || isEmpty(next) || next === ",")
              return this.flowKey = !1, yield* this.pushCount(1), yield* this.pushSpaces(!0), "flow";
          }
          // fallthrough
          default:
            return this.flowKey = !1, yield* this.parsePlainScalar();
        }
      }
      *parseQuotedScalar() {
        let quote = this.charAt(0), end = this.buffer.indexOf(quote, this.pos + 1);
        if (quote === "'")
          for (; end !== -1 && this.buffer[end + 1] === "'"; )
            end = this.buffer.indexOf("'", end + 2);
        else
          for (; end !== -1; ) {
            let n = 0;
            for (; this.buffer[end - 1 - n] === "\\"; )
              n += 1;
            if (n % 2 === 0)
              break;
            end = this.buffer.indexOf('"', end + 1);
          }
        let qb = this.buffer.substring(0, end), nl = qb.indexOf(`
`, this.pos);
        if (nl !== -1) {
          for (; nl !== -1; ) {
            let cs = this.continueScalar(nl + 1);
            if (cs === -1)
              break;
            nl = qb.indexOf(`
`, cs);
          }
          nl !== -1 && (end = nl - (qb[nl - 1] === "\r" ? 2 : 1));
        }
        if (end === -1) {
          if (!this.atEnd)
            return this.setNext("quoted-scalar");
          end = this.buffer.length;
        }
        return yield* this.pushToIndex(end + 1, !1), this.flowLevel ? "flow" : "doc";
      }
      *parseBlockScalarHeader() {
        this.blockScalarIndent = -1, this.blockScalarKeep = !1;
        let i = this.pos;
        for (; ; ) {
          let ch = this.buffer[++i];
          if (ch === "+")
            this.blockScalarKeep = !0;
          else if (ch > "0" && ch <= "9")
            this.blockScalarIndent = Number(ch) - 1;
          else if (ch !== "-")
            break;
        }
        return yield* this.pushUntil((ch) => isEmpty(ch) || ch === "#");
      }
      *parseBlockScalar() {
        let nl = this.pos - 1, indent = 0, ch;
        loop: for (let i2 = this.pos; ch = this.buffer[i2]; ++i2)
          switch (ch) {
            case " ":
              indent += 1;
              break;
            case `
`:
              nl = i2, indent = 0;
              break;
            case "\r": {
              let next = this.buffer[i2 + 1];
              if (!next && !this.atEnd)
                return this.setNext("block-scalar");
              if (next === `
`)
                break;
            }
            // fallthrough
            default:
              break loop;
          }
        if (!ch && !this.atEnd)
          return this.setNext("block-scalar");
        if (indent >= this.indentNext) {
          this.blockScalarIndent === -1 ? this.indentNext = indent : this.indentNext = this.blockScalarIndent + (this.indentNext === 0 ? 1 : this.indentNext);
          do {
            let cs = this.continueScalar(nl + 1);
            if (cs === -1)
              break;
            nl = this.buffer.indexOf(`
`, cs);
          } while (nl !== -1);
          if (nl === -1) {
            if (!this.atEnd)
              return this.setNext("block-scalar");
            nl = this.buffer.length;
          }
        }
        let i = nl + 1;
        for (ch = this.buffer[i]; ch === " "; )
          ch = this.buffer[++i];
        if (ch === "	") {
          for (; ch === "	" || ch === " " || ch === "\r" || ch === `
`; )
            ch = this.buffer[++i];
          nl = i - 1;
        } else if (!this.blockScalarKeep)
          do {
            let i2 = nl - 1, ch2 = this.buffer[i2];
            ch2 === "\r" && (ch2 = this.buffer[--i2]);
            let lastChar = i2;
            for (; ch2 === " "; )
              ch2 = this.buffer[--i2];
            if (ch2 === `
` && i2 >= this.pos && i2 + 1 + indent > lastChar)
              nl = i2;
            else
              break;
          } while (!0);
        return yield cst.SCALAR, yield* this.pushToIndex(nl + 1, !0), yield* this.parseLineStart();
      }
      *parsePlainScalar() {
        let inFlow = this.flowLevel > 0, end = this.pos - 1, i = this.pos - 1, ch;
        for (; ch = this.buffer[++i]; )
          if (ch === ":") {
            let next = this.buffer[i + 1];
            if (isEmpty(next) || inFlow && flowIndicatorChars.has(next))
              break;
            end = i;
          } else if (isEmpty(ch)) {
            let next = this.buffer[i + 1];
            if (ch === "\r" && (next === `
` ? (i += 1, ch = `
`, next = this.buffer[i + 1]) : end = i), next === "#" || inFlow && flowIndicatorChars.has(next))
              break;
            if (ch === `
`) {
              let cs = this.continueScalar(i + 1);
              if (cs === -1)
                break;
              i = Math.max(i, cs - 2);
            }
          } else {
            if (inFlow && flowIndicatorChars.has(ch))
              break;
            end = i;
          }
        return !ch && !this.atEnd ? this.setNext("plain-scalar") : (yield cst.SCALAR, yield* this.pushToIndex(end + 1, !0), inFlow ? "flow" : "doc");
      }
      *pushCount(n) {
        return n > 0 ? (yield this.buffer.substr(this.pos, n), this.pos += n, n) : 0;
      }
      *pushToIndex(i, allowEmpty) {
        let s = this.buffer.slice(this.pos, i);
        return s ? (yield s, this.pos += s.length, s.length) : (allowEmpty && (yield ""), 0);
      }
      *pushIndicators() {
        let n = 0;
        loop: for (; ; ) {
          switch (this.charAt(0)) {
            case "!":
              n += yield* this.pushTag(), n += yield* this.pushSpaces(!0);
              continue loop;
            case "&":
              n += yield* this.pushUntil(isNotAnchorChar), n += yield* this.pushSpaces(!0);
              continue loop;
            case "-":
            // this is an error
            case "?":
            // this is an error outside flow collections
            case ":": {
              let inFlow = this.flowLevel > 0, ch1 = this.charAt(1);
              if (isEmpty(ch1) || inFlow && flowIndicatorChars.has(ch1)) {
                inFlow ? this.flowKey && (this.flowKey = !1) : this.indentNext = this.indentValue + 1, n += yield* this.pushCount(1), n += yield* this.pushSpaces(!0);
                continue loop;
              }
            }
          }
          break loop;
        }
        return n;
      }
      *pushTag() {
        if (this.charAt(1) === "<") {
          let i = this.pos + 2, ch = this.buffer[i];
          for (; !isEmpty(ch) && ch !== ">"; )
            ch = this.buffer[++i];
          return yield* this.pushToIndex(ch === ">" ? i + 1 : i, !1);
        } else {
          let i = this.pos + 1, ch = this.buffer[i];
          for (; ch; )
            if (tagChars.has(ch))
              ch = this.buffer[++i];
            else if (ch === "%" && hexDigits.has(this.buffer[i + 1]) && hexDigits.has(this.buffer[i + 2]))
              ch = this.buffer[i += 3];
            else
              break;
          return yield* this.pushToIndex(i, !1);
        }
      }
      *pushNewline() {
        let ch = this.buffer[this.pos];
        return ch === `
` ? yield* this.pushCount(1) : ch === "\r" && this.charAt(1) === `
` ? yield* this.pushCount(2) : 0;
      }
      *pushSpaces(allowTabs) {
        let i = this.pos - 1, ch;
        do
          ch = this.buffer[++i];
        while (ch === " " || allowTabs && ch === "	");
        let n = i - this.pos;
        return n > 0 && (yield this.buffer.substr(this.pos, n), this.pos = i), n;
      }
      *pushUntil(test) {
        let i = this.pos, ch = this.buffer[i];
        for (; !test(ch); )
          ch = this.buffer[++i];
        return yield* this.pushToIndex(i, !1);
      }
    };
    exports.Lexer = Lexer;
  }
});

// node_modules/yaml/dist/parse/line-counter.js
var require_line_counter = __commonJS({
  "node_modules/yaml/dist/parse/line-counter.js"(exports) {
    "use strict";
    var LineCounter2 = class {
      constructor() {
        this.lineStarts = [], this.addNewLine = (offset) => this.lineStarts.push(offset), this.linePos = (offset) => {
          let low = 0, high = this.lineStarts.length;
          for (; low < high; ) {
            let mid = low + high >> 1;
            this.lineStarts[mid] < offset ? low = mid + 1 : high = mid;
          }
          if (this.lineStarts[low] === offset)
            return { line: low + 1, col: 1 };
          if (low === 0)
            return { line: 0, col: offset };
          let start = this.lineStarts[low - 1];
          return { line: low, col: offset - start + 1 };
        };
      }
    };
    exports.LineCounter = LineCounter2;
  }
});

// node_modules/yaml/dist/parse/parser.js
var require_parser = __commonJS({
  "node_modules/yaml/dist/parse/parser.js"(exports) {
    "use strict";
    var node_process = __require("process"), cst = require_cst(), lexer = require_lexer();
    function includesToken(list, type) {
      for (let i = 0; i < list.length; ++i)
        if (list[i].type === type)
          return !0;
      return !1;
    }
    function findNonEmptyIndex(list) {
      for (let i = 0; i < list.length; ++i)
        switch (list[i].type) {
          case "space":
          case "comment":
          case "newline":
            break;
          default:
            return i;
        }
      return -1;
    }
    function isFlowToken(token) {
      switch (token?.type) {
        case "alias":
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar":
        case "flow-collection":
          return !0;
        default:
          return !1;
      }
    }
    function getPrevProps(parent) {
      switch (parent.type) {
        case "document":
          return parent.start;
        case "block-map": {
          let it = parent.items[parent.items.length - 1];
          return it.sep ?? it.start;
        }
        case "block-seq":
          return parent.items[parent.items.length - 1].start;
        /* istanbul ignore next should not happen */
        default:
          return [];
      }
    }
    function getFirstKeyStartProps(prev) {
      if (prev.length === 0)
        return [];
      let i = prev.length;
      loop: for (; --i >= 0; )
        switch (prev[i].type) {
          case "doc-start":
          case "explicit-key-ind":
          case "map-value-ind":
          case "seq-item-ind":
          case "newline":
            break loop;
        }
      for (; prev[++i]?.type === "space"; )
        ;
      return prev.splice(i, prev.length);
    }
    function arrayPushArray(target, source) {
      if (source.length < 1e5)
        Array.prototype.push.apply(target, source);
      else
        for (let i = 0; i < source.length; ++i)
          target.push(source[i]);
    }
    function fixFlowSeqItems(fc) {
      if (fc.start.type === "flow-seq-start")
        for (let it of fc.items)
          it.sep && !it.value && !includesToken(it.start, "explicit-key-ind") && !includesToken(it.sep, "map-value-ind") && (it.key && (it.value = it.key), delete it.key, isFlowToken(it.value) ? it.value.end ? arrayPushArray(it.value.end, it.sep) : it.value.end = it.sep : arrayPushArray(it.start, it.sep), delete it.sep);
    }
    var Parser2 = class {
      /**
       * @param onNewLine - If defined, called separately with the start position of
       *   each new line (in `parse()`, including the start of input).
       */
      constructor(onNewLine) {
        this.atNewLine = !0, this.atScalar = !1, this.indent = 0, this.offset = 0, this.onKeyLine = !1, this.stack = [], this.source = "", this.type = "", this.lexer = new lexer.Lexer(), this.onNewLine = onNewLine;
      }
      /**
       * Parse `source` as a YAML stream.
       * If `incomplete`, a part of the last line may be left as a buffer for the next call.
       *
       * Errors are not thrown, but yielded as `{ type: 'error', message }` tokens.
       *
       * @returns A generator of tokens representing each directive, document, and other structure.
       */
      *parse(source, incomplete = !1) {
        this.onNewLine && this.offset === 0 && this.onNewLine(0);
        for (let lexeme of this.lexer.lex(source, incomplete))
          yield* this.next(lexeme);
        incomplete || (yield* this.end());
      }
      /**
       * Advance the parser by the `source` of one lexical token.
       */
      *next(source) {
        if (this.source = source, node_process.env.LOG_TOKENS && console.log("|", cst.prettyToken(source)), this.atScalar) {
          this.atScalar = !1, yield* this.step(), this.offset += source.length;
          return;
        }
        let type = cst.tokenType(source);
        if (type)
          if (type === "scalar")
            this.atNewLine = !1, this.atScalar = !0, this.type = "scalar";
          else {
            switch (this.type = type, yield* this.step(), type) {
              case "newline":
                this.atNewLine = !0, this.indent = 0, this.onNewLine && this.onNewLine(this.offset + source.length);
                break;
              case "space":
                this.atNewLine && source[0] === " " && (this.indent += source.length);
                break;
              case "explicit-key-ind":
              case "map-value-ind":
              case "seq-item-ind":
                this.atNewLine && (this.indent += source.length);
                break;
              case "doc-mode":
              case "flow-error-end":
                return;
              default:
                this.atNewLine = !1;
            }
            this.offset += source.length;
          }
        else {
          let message = `Not a YAML token: ${source}`;
          yield* this.pop({ type: "error", offset: this.offset, message, source }), this.offset += source.length;
        }
      }
      /** Call at end of input to push out any remaining constructions */
      *end() {
        for (; this.stack.length > 0; )
          yield* this.pop();
      }
      get sourceToken() {
        return {
          type: this.type,
          offset: this.offset,
          indent: this.indent,
          source: this.source
        };
      }
      *step() {
        let top = this.peek(1);
        if (this.type === "doc-end" && top?.type !== "doc-end") {
          for (; this.stack.length > 0; )
            yield* this.pop();
          this.stack.push({
            type: "doc-end",
            offset: this.offset,
            source: this.source
          });
          return;
        }
        if (!top)
          return yield* this.stream();
        switch (top.type) {
          case "document":
            return yield* this.document(top);
          case "alias":
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return yield* this.scalar(top);
          case "block-scalar":
            return yield* this.blockScalar(top);
          case "block-map":
            return yield* this.blockMap(top);
          case "block-seq":
            return yield* this.blockSequence(top);
          case "flow-collection":
            return yield* this.flowCollection(top);
          case "doc-end":
            return yield* this.documentEnd(top);
        }
        yield* this.pop();
      }
      peek(n) {
        return this.stack[this.stack.length - n];
      }
      *pop(error) {
        let token = error ?? this.stack.pop();
        if (!token)
          yield { type: "error", offset: this.offset, source: "", message: "Tried to pop an empty stack" };
        else if (this.stack.length === 0)
          yield token;
        else {
          let top = this.peek(1);
          switch (token.type === "block-scalar" ? token.indent = "indent" in top ? top.indent : 0 : token.type === "flow-collection" && top.type === "document" && (token.indent = 0), token.type === "flow-collection" && fixFlowSeqItems(token), top.type) {
            case "document":
              top.value = token;
              break;
            case "block-scalar":
              top.props.push(token);
              break;
            case "block-map": {
              let it = top.items[top.items.length - 1];
              if (it.value) {
                top.items.push({ start: [], key: token, sep: [] }), this.onKeyLine = !0;
                return;
              } else if (it.sep)
                it.value = token;
              else {
                Object.assign(it, { key: token, sep: [] }), this.onKeyLine = !it.explicitKey;
                return;
              }
              break;
            }
            case "block-seq": {
              let it = top.items[top.items.length - 1];
              it.value ? top.items.push({ start: [], value: token }) : it.value = token;
              break;
            }
            case "flow-collection": {
              let it = top.items[top.items.length - 1];
              !it || it.value ? top.items.push({ start: [], key: token, sep: [] }) : it.sep ? it.value = token : Object.assign(it, { key: token, sep: [] });
              return;
            }
            /* istanbul ignore next should not happen */
            default:
              yield* this.pop(), yield* this.pop(token);
          }
          if ((top.type === "document" || top.type === "block-map" || top.type === "block-seq") && (token.type === "block-map" || token.type === "block-seq")) {
            let last = token.items[token.items.length - 1];
            last && !last.sep && !last.value && last.start.length > 0 && findNonEmptyIndex(last.start) === -1 && (token.indent === 0 || last.start.every((st) => st.type !== "comment" || st.indent < token.indent)) && (top.type === "document" ? top.end = last.start : top.items.push({ start: last.start }), token.items.splice(-1, 1));
          }
        }
      }
      *stream() {
        switch (this.type) {
          case "directive-line":
            yield { type: "directive", offset: this.offset, source: this.source };
            return;
          case "byte-order-mark":
          case "space":
          case "comment":
          case "newline":
            yield this.sourceToken;
            return;
          case "doc-mode":
          case "doc-start": {
            let doc = {
              type: "document",
              offset: this.offset,
              start: []
            };
            this.type === "doc-start" && doc.start.push(this.sourceToken), this.stack.push(doc);
            return;
          }
        }
        yield {
          type: "error",
          offset: this.offset,
          message: `Unexpected ${this.type} token in YAML stream`,
          source: this.source
        };
      }
      *document(doc) {
        if (doc.value)
          return yield* this.lineEnd(doc);
        switch (this.type) {
          case "doc-start": {
            findNonEmptyIndex(doc.start) !== -1 ? (yield* this.pop(), yield* this.step()) : doc.start.push(this.sourceToken);
            return;
          }
          case "anchor":
          case "tag":
          case "space":
          case "comment":
          case "newline":
            doc.start.push(this.sourceToken);
            return;
        }
        let bv = this.startBlockValue(doc);
        bv ? this.stack.push(bv) : yield {
          type: "error",
          offset: this.offset,
          message: `Unexpected ${this.type} token in YAML document`,
          source: this.source
        };
      }
      *scalar(scalar) {
        if (this.type === "map-value-ind") {
          let prev = getPrevProps(this.peek(2)), start = getFirstKeyStartProps(prev), sep;
          scalar.end ? (sep = scalar.end, sep.push(this.sourceToken), delete scalar.end) : sep = [this.sourceToken];
          let map = {
            type: "block-map",
            offset: scalar.offset,
            indent: scalar.indent,
            items: [{ start, key: scalar, sep }]
          };
          this.onKeyLine = !0, this.stack[this.stack.length - 1] = map;
        } else
          yield* this.lineEnd(scalar);
      }
      *blockScalar(scalar) {
        switch (this.type) {
          case "space":
          case "comment":
          case "newline":
            scalar.props.push(this.sourceToken);
            return;
          case "scalar":
            if (scalar.source = this.source, this.atNewLine = !0, this.indent = 0, this.onNewLine) {
              let nl = this.source.indexOf(`
`) + 1;
              for (; nl !== 0; )
                this.onNewLine(this.offset + nl), nl = this.source.indexOf(`
`, nl) + 1;
            }
            yield* this.pop();
            break;
          /* istanbul ignore next should not happen */
          default:
            yield* this.pop(), yield* this.step();
        }
      }
      *blockMap(map) {
        let it = map.items[map.items.length - 1];
        switch (this.type) {
          case "newline":
            if (this.onKeyLine = !1, it.value) {
              let end = "end" in it.value ? it.value.end : void 0;
              (Array.isArray(end) ? end[end.length - 1] : void 0)?.type === "comment" ? end?.push(this.sourceToken) : map.items.push({ start: [this.sourceToken] });
            } else it.sep ? it.sep.push(this.sourceToken) : it.start.push(this.sourceToken);
            return;
          case "space":
          case "comment":
            if (it.value)
              map.items.push({ start: [this.sourceToken] });
            else if (it.sep)
              it.sep.push(this.sourceToken);
            else {
              if (this.atIndentedComment(it.start, map.indent)) {
                let end = map.items[map.items.length - 2]?.value?.end;
                if (Array.isArray(end)) {
                  arrayPushArray(end, it.start), end.push(this.sourceToken), map.items.pop();
                  return;
                }
              }
              it.start.push(this.sourceToken);
            }
            return;
        }
        if (this.indent >= map.indent) {
          let atMapIndent = !this.onKeyLine && this.indent === map.indent, atNextItem = atMapIndent && (it.sep || it.explicitKey) && this.type !== "seq-item-ind", start = [];
          if (atNextItem && it.sep && !it.value) {
            let nl = [];
            for (let i = 0; i < it.sep.length; ++i) {
              let st = it.sep[i];
              switch (st.type) {
                case "newline":
                  nl.push(i);
                  break;
                case "space":
                  break;
                case "comment":
                  st.indent > map.indent && (nl.length = 0);
                  break;
                default:
                  nl.length = 0;
              }
            }
            nl.length >= 2 && (start = it.sep.splice(nl[1]));
          }
          switch (this.type) {
            case "anchor":
            case "tag":
              atNextItem || it.value ? (start.push(this.sourceToken), map.items.push({ start }), this.onKeyLine = !0) : it.sep ? it.sep.push(this.sourceToken) : it.start.push(this.sourceToken);
              return;
            case "explicit-key-ind":
              !it.sep && !it.explicitKey ? (it.start.push(this.sourceToken), it.explicitKey = !0) : atNextItem || it.value ? (start.push(this.sourceToken), map.items.push({ start, explicitKey: !0 })) : this.stack.push({
                type: "block-map",
                offset: this.offset,
                indent: this.indent,
                items: [{ start: [this.sourceToken], explicitKey: !0 }]
              }), this.onKeyLine = !0;
              return;
            case "map-value-ind":
              if (it.explicitKey)
                if (it.sep)
                  if (it.value)
                    map.items.push({ start: [], key: null, sep: [this.sourceToken] });
                  else if (includesToken(it.sep, "map-value-ind"))
                    this.stack.push({
                      type: "block-map",
                      offset: this.offset,
                      indent: this.indent,
                      items: [{ start, key: null, sep: [this.sourceToken] }]
                    });
                  else if (isFlowToken(it.key) && !includesToken(it.sep, "newline")) {
                    let start2 = getFirstKeyStartProps(it.start), key = it.key, sep = it.sep;
                    sep.push(this.sourceToken), delete it.key, delete it.sep, this.stack.push({
                      type: "block-map",
                      offset: this.offset,
                      indent: this.indent,
                      items: [{ start: start2, key, sep }]
                    });
                  } else start.length > 0 ? it.sep = it.sep.concat(start, this.sourceToken) : it.sep.push(this.sourceToken);
                else if (includesToken(it.start, "newline"))
                  Object.assign(it, { key: null, sep: [this.sourceToken] });
                else {
                  let start2 = getFirstKeyStartProps(it.start);
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start: start2, key: null, sep: [this.sourceToken] }]
                  });
                }
              else
                it.sep ? it.value || atNextItem ? map.items.push({ start, key: null, sep: [this.sourceToken] }) : includesToken(it.sep, "map-value-ind") ? this.stack.push({
                  type: "block-map",
                  offset: this.offset,
                  indent: this.indent,
                  items: [{ start: [], key: null, sep: [this.sourceToken] }]
                }) : it.sep.push(this.sourceToken) : Object.assign(it, { key: null, sep: [this.sourceToken] });
              this.onKeyLine = !0;
              return;
            case "alias":
            case "scalar":
            case "single-quoted-scalar":
            case "double-quoted-scalar": {
              let fs = this.flowScalar(this.type);
              atNextItem || it.value ? (map.items.push({ start, key: fs, sep: [] }), this.onKeyLine = !0) : it.sep ? this.stack.push(fs) : (Object.assign(it, { key: fs, sep: [] }), this.onKeyLine = !0);
              return;
            }
            default: {
              let bv = this.startBlockValue(map);
              if (bv) {
                if (bv.type === "block-seq") {
                  if (!it.explicitKey && it.sep && !includesToken(it.sep, "newline")) {
                    yield* this.pop({
                      type: "error",
                      offset: this.offset,
                      message: "Unexpected block-seq-ind on same line with key",
                      source: this.source
                    });
                    return;
                  }
                } else atMapIndent && map.items.push({ start });
                this.stack.push(bv);
                return;
              }
            }
          }
        }
        yield* this.pop(), yield* this.step();
      }
      *blockSequence(seq) {
        let it = seq.items[seq.items.length - 1];
        switch (this.type) {
          case "newline":
            if (it.value) {
              let end = "end" in it.value ? it.value.end : void 0;
              (Array.isArray(end) ? end[end.length - 1] : void 0)?.type === "comment" ? end?.push(this.sourceToken) : seq.items.push({ start: [this.sourceToken] });
            } else
              it.start.push(this.sourceToken);
            return;
          case "space":
          case "comment":
            if (it.value)
              seq.items.push({ start: [this.sourceToken] });
            else {
              if (this.atIndentedComment(it.start, seq.indent)) {
                let end = seq.items[seq.items.length - 2]?.value?.end;
                if (Array.isArray(end)) {
                  arrayPushArray(end, it.start), end.push(this.sourceToken), seq.items.pop();
                  return;
                }
              }
              it.start.push(this.sourceToken);
            }
            return;
          case "anchor":
          case "tag":
            if (it.value || this.indent <= seq.indent)
              break;
            it.start.push(this.sourceToken);
            return;
          case "seq-item-ind":
            if (this.indent !== seq.indent)
              break;
            it.value || includesToken(it.start, "seq-item-ind") ? seq.items.push({ start: [this.sourceToken] }) : it.start.push(this.sourceToken);
            return;
        }
        if (this.indent > seq.indent) {
          let bv = this.startBlockValue(seq);
          if (bv) {
            this.stack.push(bv);
            return;
          }
        }
        yield* this.pop(), yield* this.step();
      }
      *flowCollection(fc) {
        let it = fc.items[fc.items.length - 1];
        if (this.type === "flow-error-end") {
          let top;
          do
            yield* this.pop(), top = this.peek(1);
          while (top?.type === "flow-collection");
        } else if (fc.end.length === 0) {
          switch (this.type) {
            case "comma":
            case "explicit-key-ind":
              !it || it.sep ? fc.items.push({ start: [this.sourceToken] }) : it.start.push(this.sourceToken);
              return;
            case "map-value-ind":
              !it || it.value ? fc.items.push({ start: [], key: null, sep: [this.sourceToken] }) : it.sep ? it.sep.push(this.sourceToken) : Object.assign(it, { key: null, sep: [this.sourceToken] });
              return;
            case "space":
            case "comment":
            case "newline":
            case "anchor":
            case "tag":
              !it || it.value ? fc.items.push({ start: [this.sourceToken] }) : it.sep ? it.sep.push(this.sourceToken) : it.start.push(this.sourceToken);
              return;
            case "alias":
            case "scalar":
            case "single-quoted-scalar":
            case "double-quoted-scalar": {
              let fs = this.flowScalar(this.type);
              !it || it.value ? fc.items.push({ start: [], key: fs, sep: [] }) : it.sep ? this.stack.push(fs) : Object.assign(it, { key: fs, sep: [] });
              return;
            }
            case "flow-map-end":
            case "flow-seq-end":
              fc.end.push(this.sourceToken);
              return;
          }
          let bv = this.startBlockValue(fc);
          bv ? this.stack.push(bv) : (yield* this.pop(), yield* this.step());
        } else {
          let parent = this.peek(2);
          if (parent.type === "block-map" && (this.type === "map-value-ind" && parent.indent === fc.indent || this.type === "newline" && !parent.items[parent.items.length - 1].sep))
            yield* this.pop(), yield* this.step();
          else if (this.type === "map-value-ind" && parent.type !== "flow-collection") {
            let prev = getPrevProps(parent), start = getFirstKeyStartProps(prev);
            fixFlowSeqItems(fc);
            let sep = fc.end.splice(1, fc.end.length);
            sep.push(this.sourceToken);
            let map = {
              type: "block-map",
              offset: fc.offset,
              indent: fc.indent,
              items: [{ start, key: fc, sep }]
            };
            this.onKeyLine = !0, this.stack[this.stack.length - 1] = map;
          } else
            yield* this.lineEnd(fc);
        }
      }
      flowScalar(type) {
        if (this.onNewLine) {
          let nl = this.source.indexOf(`
`) + 1;
          for (; nl !== 0; )
            this.onNewLine(this.offset + nl), nl = this.source.indexOf(`
`, nl) + 1;
        }
        return {
          type,
          offset: this.offset,
          indent: this.indent,
          source: this.source
        };
      }
      startBlockValue(parent) {
        switch (this.type) {
          case "alias":
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return this.flowScalar(this.type);
          case "block-scalar-header":
            return {
              type: "block-scalar",
              offset: this.offset,
              indent: this.indent,
              props: [this.sourceToken],
              source: ""
            };
          case "flow-map-start":
          case "flow-seq-start":
            return {
              type: "flow-collection",
              offset: this.offset,
              indent: this.indent,
              start: this.sourceToken,
              items: [],
              end: []
            };
          case "seq-item-ind":
            return {
              type: "block-seq",
              offset: this.offset,
              indent: this.indent,
              items: [{ start: [this.sourceToken] }]
            };
          case "explicit-key-ind": {
            this.onKeyLine = !0;
            let prev = getPrevProps(parent), start = getFirstKeyStartProps(prev);
            return start.push(this.sourceToken), {
              type: "block-map",
              offset: this.offset,
              indent: this.indent,
              items: [{ start, explicitKey: !0 }]
            };
          }
          case "map-value-ind": {
            this.onKeyLine = !0;
            let prev = getPrevProps(parent), start = getFirstKeyStartProps(prev);
            return {
              type: "block-map",
              offset: this.offset,
              indent: this.indent,
              items: [{ start, key: null, sep: [this.sourceToken] }]
            };
          }
        }
        return null;
      }
      atIndentedComment(start, indent) {
        return this.type !== "comment" || this.indent <= indent ? !1 : start.every((st) => st.type === "newline" || st.type === "space");
      }
      *documentEnd(docEnd) {
        this.type !== "doc-mode" && (docEnd.end ? docEnd.end.push(this.sourceToken) : docEnd.end = [this.sourceToken], this.type === "newline" && (yield* this.pop()));
      }
      *lineEnd(token) {
        switch (this.type) {
          case "comma":
          case "doc-start":
          case "doc-end":
          case "flow-seq-end":
          case "flow-map-end":
          case "map-value-ind":
            yield* this.pop(), yield* this.step();
            break;
          case "newline":
            this.onKeyLine = !1;
          default:
            token.end ? token.end.push(this.sourceToken) : token.end = [this.sourceToken], this.type === "newline" && (yield* this.pop());
        }
      }
    };
    exports.Parser = Parser2;
  }
});

// node_modules/yaml/dist/public-api.js
var require_public_api = __commonJS({
  "node_modules/yaml/dist/public-api.js"(exports) {
    "use strict";
    var composer = require_composer(), Document = require_Document(), errors = require_errors(), log = require_log(), identity = require_identity(), lineCounter = require_line_counter(), parser = require_parser();
    function parseOptions(options) {
      let prettyErrors = options.prettyErrors !== !1;
      return { lineCounter: options.lineCounter || prettyErrors && new lineCounter.LineCounter() || null, prettyErrors };
    }
    function parseAllDocuments(source, options = {}) {
      let { lineCounter: lineCounter2, prettyErrors } = parseOptions(options), parser$1 = new parser.Parser(lineCounter2?.addNewLine), composer$1 = new composer.Composer(options), docs = Array.from(composer$1.compose(parser$1.parse(source)));
      if (prettyErrors && lineCounter2)
        for (let doc of docs)
          doc.errors.forEach(errors.prettifyError(source, lineCounter2)), doc.warnings.forEach(errors.prettifyError(source, lineCounter2));
      return docs.length > 0 ? docs : Object.assign([], { empty: !0 }, composer$1.streamInfo());
    }
    function parseDocument2(source, options = {}) {
      let { lineCounter: lineCounter2, prettyErrors } = parseOptions(options), parser$1 = new parser.Parser(lineCounter2?.addNewLine), composer$1 = new composer.Composer(options), doc = null;
      for (let _doc of composer$1.compose(parser$1.parse(source), !0, source.length))
        if (!doc)
          doc = _doc;
        else if (doc.options.logLevel !== "silent") {
          doc.errors.push(new errors.YAMLParseError(_doc.range.slice(0, 2), "MULTIPLE_DOCS", "Source contains multiple documents; please use YAML.parseAllDocuments()"));
          break;
        }
      return prettyErrors && lineCounter2 && (doc.errors.forEach(errors.prettifyError(source, lineCounter2)), doc.warnings.forEach(errors.prettifyError(source, lineCounter2))), doc;
    }
    function parse2(src, reviver, options) {
      let _reviver;
      typeof reviver == "function" ? _reviver = reviver : options === void 0 && reviver && typeof reviver == "object" && (options = reviver);
      let doc = parseDocument2(src, options);
      if (!doc)
        return null;
      if (doc.warnings.forEach((warning) => log.warn(doc.options.logLevel, warning)), doc.errors.length > 0) {
        if (doc.options.logLevel !== "silent")
          throw doc.errors[0];
        doc.errors = [];
      }
      return doc.toJS(Object.assign({ reviver: _reviver }, options));
    }
    function stringify(value, replacer, options) {
      let _replacer = null;
      if (typeof replacer == "function" || Array.isArray(replacer) ? _replacer = replacer : options === void 0 && replacer && (options = replacer), typeof options == "string" && (options = options.length), typeof options == "number") {
        let indent = Math.round(options);
        options = indent < 1 ? void 0 : indent > 8 ? { indent: 8 } : { indent };
      }
      if (value === void 0) {
        let { keepUndefined } = options ?? replacer ?? {};
        if (!keepUndefined)
          return;
      }
      return identity.isDocument(value) && !_replacer ? value.toString(options) : new Document.Document(value, _replacer, options).toString(options);
    }
    exports.parse = parse2;
    exports.parseAllDocuments = parseAllDocuments;
    exports.parseDocument = parseDocument2;
    exports.stringify = stringify;
  }
});

// node_modules/yaml/dist/index.js
var require_dist = __commonJS({
  "node_modules/yaml/dist/index.js"(exports) {
    "use strict";
    var composer = require_composer(), Document = require_Document(), Schema = require_Schema(), errors = require_errors(), Alias = require_Alias(), identity = require_identity(), Pair = require_Pair(), Scalar = require_Scalar(), YAMLMap = require_YAMLMap(), YAMLSeq = require_YAMLSeq(), cst = require_cst(), lexer = require_lexer(), lineCounter = require_line_counter(), parser = require_parser(), publicApi = require_public_api(), visit = require_visit();
    exports.Composer = composer.Composer;
    exports.Document = Document.Document;
    exports.Schema = Schema.Schema;
    exports.YAMLError = errors.YAMLError;
    exports.YAMLParseError = errors.YAMLParseError;
    exports.YAMLWarning = errors.YAMLWarning;
    exports.Alias = Alias.Alias;
    exports.isAlias = identity.isAlias;
    exports.isCollection = identity.isCollection;
    exports.isDocument = identity.isDocument;
    exports.isMap = identity.isMap;
    exports.isNode = identity.isNode;
    exports.isPair = identity.isPair;
    exports.isScalar = identity.isScalar;
    exports.isSeq = identity.isSeq;
    exports.Pair = Pair.Pair;
    exports.Scalar = Scalar.Scalar;
    exports.YAMLMap = YAMLMap.YAMLMap;
    exports.YAMLSeq = YAMLSeq.YAMLSeq;
    exports.CST = cst;
    exports.Lexer = lexer.Lexer;
    exports.LineCounter = lineCounter.LineCounter;
    exports.Parser = parser.Parser;
    exports.parse = publicApi.parse;
    exports.parseAllDocuments = publicApi.parseAllDocuments;
    exports.parseDocument = publicApi.parseDocument;
    exports.stringify = publicApi.stringify;
    exports.visit = visit.visit;
    exports.visitAsync = visit.visitAsync;
  }
});

// cli/codelens.ts
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename as basename2, join, resolve } from "node:path";
import { parseArgs } from "node:util";

// src/engine/diff.ts
var HUNK = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@ ?(.*)$/;
function unquote(p) {
  if (!p.startsWith('"')) return p.replace(/\t.*$/, "");
  let bytes = [], body = p.slice(1, p.lastIndexOf('"')), named = { n: 10, t: 9, r: 13, '"': 34, "\\": 92 };
  for (let i = 0; i < body.length; i++) {
    if (body[i] !== "\\") {
      bytes.push(...new TextEncoder().encode(body[i]));
      continue;
    }
    let octal = /^[0-7]{3}/.exec(body.slice(i + 1));
    octal ? (bytes.push(parseInt(octal[0], 8)), i += 3) : (bytes.push(named[body[i + 1]] ?? body.charCodeAt(i + 1)), i += 1);
  }
  return new TextDecoder().decode(new Uint8Array(bytes));
}
var stripPrefix = (p) => unquote(p).replace(/^[ab]\//, "");
function parseDiff(text) {
  let lines = text.replace(/\r\n/g, `
`).split(`
`), files = [], file = null, open = (path) => {
    let f = { path, status: "modified", binary: !1, additions: 0, deletions: 0, hunks: [] };
    return files.push(f), f;
  };
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    if (line.startsWith("diff --git ")) {
      let rest = line.slice(11), quoted = /^("(?:[^"\\]|\\.)*"|\S.*?) ("(?:[^"\\]|\\.)*"|b\/.*)$/.exec(rest);
      file = open(quoted ? stripPrefix(quoted[2]) : rest);
      continue;
    }
    if (line.startsWith("--- ")) {
      let next = lines[i + 1] ?? "";
      if (!next.startsWith("+++ ")) continue;
      let from = line.slice(4), to = next.slice(4);
      if ((!file || file.hunks.length > 0) && (file = open("")), from.startsWith("/dev/null") && (file.status = "added"), to.startsWith("/dev/null"))
        file.status = "deleted", file.path = stripPrefix(from);
      else {
        file.path = stripPrefix(to);
        let old = stripPrefix(from);
        file.status === "renamed" && (file.oldPath = old);
      }
      i++;
      continue;
    }
    if (file)
      if (line.startsWith("new file mode")) file.status = "added";
      else if (line.startsWith("deleted file mode")) file.status = "deleted";
      else if (line.startsWith("rename from "))
        file.status = "renamed", file.oldPath = unquote(line.slice(12));
      else if (line.startsWith("rename to ")) file.path = unquote(line.slice(10));
      else if (line.startsWith("Binary files ") || line === "GIT binary patch") file.binary = !0;
      else {
        let m = HUNK.exec(line);
        if (!m) continue;
        let oldNo = Number(m[1]), newNo = Number(m[3]), oldLeft = m[2] === void 0 ? 1 : Number(m[2]), newLeft = m[4] === void 0 ? 1 : Number(m[4]), hunk = { oldStart: oldNo, newStart: newNo, header: m[5], lines: [] };
        for (file.hunks.push(hunk); i + 1 < lines.length && (oldLeft > 0 || newLeft > 0); ) {
          let body = lines[++i], mark = body[0], content = body.slice(1);
          if (mark === "+")
            hunk.lines.push({ kind: "add", newNo: newNo++, text: content }), file.additions++, newLeft--;
          else if (mark === "-")
            hunk.lines.push({ kind: "del", oldNo: oldNo++, text: content }), file.deletions++, oldLeft--;
          else if (mark === " " || body === "")
            hunk.lines.push({ kind: "ctx", oldNo: oldNo++, newNo: newNo++, text: content }), oldLeft--, newLeft--;
          else if (mark !== "\\") {
            i--;
            break;
          }
        }
      }
  }
  return files.filter((f) => f.path);
}
function addedLines(file) {
  let out = /* @__PURE__ */ new Set();
  for (let h of file.hunks) for (let l of h.lines) l.kind === "add" && out.add(l.newNo);
  return out;
}
function visibleLines(file) {
  let out = /* @__PURE__ */ new Map();
  for (let h of file.hunks) for (let l of h.lines) l.newNo !== void 0 && out.set(l.newNo, l);
  return out;
}
function sparseContent(file) {
  let seen = visibleLines(file), last = Math.max(0, ...seen.keys());
  return Array.from({ length: last }, (_, i) => seen.get(i + 1)?.text ?? "").join(`
`);
}

// src/engine/paths.ts
var ext = (p) => p.slice(p.lastIndexOf(".") + 1).toLowerCase(), LANGS = {
  js: "js",
  jsx: "js",
  mjs: "js",
  cjs: "js",
  ts: "js",
  tsx: "js",
  mts: "js",
  cts: "js",
  py: "py",
  go: "go",
  java: "java",
  kt: "java",
  kts: "java",
  c: "c",
  h: "c",
  cc: "c",
  cpp: "c",
  hpp: "c",
  cxx: "c",
  rs: "rust",
  rb: "ruby",
  php: "php"
}, langOf = (p) => LANGS[ext(p)] ?? "other", isSource = (p) => langOf(p) !== "other", isTest = (p) => /(^|\/)(tests?|__tests__|__mocks__|spec|specs|e2e|fixtures?|testdata|cypress|playwright)\//i.test(p) || /[._-](test|spec|stories|cy|e2e)\.[a-z]+$/i.test(p) || /\.(input|output)\.[jt]sx?$/.test(p) || // codemod fixtures
/(^|\/)(test_[^/]+\.py|[^/]+_test\.(go|py)|conftest\.py)$/.test(p) || /(^|\/)[A-Z]\w*Tests?\.(java|kt)$/.test(p), isExample = (p) => /(^|\/)((\w+-)*(examples?|samples?|demos?)(-\w+)*|docs?|benchmarks?|bench)\//i.test(p), isGenerated = (p) => /(^|\/)(node_modules|vendor|third_party|dist|build|out|\.next|\.yarn|coverage|__pycache__)\//.test(p) || /\.(min|bundle|generated|gen|pb)\.[a-z]+$/i.test(p) || /\.d\.ts$/.test(p) || /(^|\/)[^/]*_pb2?\.(py|js|ts)$/.test(p), isLockfile = (p) => /(^|\/)(package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|Cargo\.lock|poetry\.lock|go\.sum|Gemfile\.lock|composer\.lock|bun\.lock)$/.test(p), isWorkflow = (p) => /(^|\/)\.github\/workflows\/[^/]+\.ya?ml$/.test(p), isOtherCi = (p) => /(^|\/)(\.gitlab-ci\.ya?ml|\.circleci\/config\.ya?ml|azure-pipelines\.ya?ml|bitbucket-pipelines\.ya?ml|Jenkinsfile[^/]*)$/.test(p), isDockerfile = (p) => /(^|\/)(Dockerfile|Containerfile)(\.[^/]+)?$|\.dockerfile$/i.test(p), SENSITIVE = [
  { re: /(^|[/_.-])(auth|login|session|oauth|jwt|password|permission|acl|rbac|crypto|token)s?([/_.-]|$)/i, label: "authentication" },
  { re: /(^|[/_.-])(payment|billing|checkout|invoice|stripe|wallet)s?([/_.-]|$)/i, label: "payments" },
  { re: /(^|\/)(migrations?|schema)(\/|\.)|\.sql$/i, label: "database schema" },
  { re: /(^|\/)\.github\/workflows\/|(^|\/)Dockerfile|\.tf$|(^|\/)(k8s|helm|terraform)\//i, label: "deployment" }
], basename = (p) => p.slice(p.lastIndexOf("/") + 1), dirname = (p) => p.includes("/") ? p.slice(0, p.lastIndexOf("/")) : "";
function joinPath(dir, rel) {
  let out = dir ? dir.split("/") : [];
  for (let part of rel.split("/"))
    if (!(part === "" || part === "."))
      if (part === "..") {
        if (out.length === 0) return null;
        out.pop();
      } else out.push(part);
  return out.join("/");
}

// src/engine/evidence.ts
var IGNORE = /codelens-ignore(?:-next-line)?(?:\s+([\w.,\s-]+))?/;
function judgeStatic(f, lines) {
  let here = IGNORE.exec(lines.get(f.line) ?? ""), above = /codelens-ignore-next-line/.test(lines.get(f.line - 1) ?? "") ? IGNORE.exec(lines.get(f.line - 1)) : null, m = here ?? above;
  if (m && (!m[1]?.trim() || m[1].includes(f.ruleId ?? "\0"))) return { status: "refuted", method: "rule", reason: "Suppressed by a codelens-ignore comment." };
  let alwaysMatters = /^(test\.focused|code\.merge-marker|ci\.|docker\.|deps\.)/.test(f.ruleId ?? "");
  return !alwaysMatters && isTest(f.file) ? { status: "refuted", method: "rule", reason: "In test code, which does not run in production." } : !alwaysMatters && isExample(f.file) ? { status: "refuted", method: "rule", reason: "In example or documentation code." } : { status: "verified", method: "rule", reason: "Matched by a deterministic rule on the parsed source." };
}
var words = (s) => new Set(s.toLowerCase().match(/[a-z]{4,}/g) ?? []);
function similar(a, b) {
  let [x, y] = [words(a), words(b)];
  if (!x.size || !y.size) return 0;
  let shared = 0;
  for (let w of x) y.has(w) && shared++;
  return shared / Math.min(x.size, y.size);
}
function mergeDuplicates(findings) {
  let kept = [], order = [...findings].sort((a, b) => a.source === b.source ? b.confidence - a.confidence : a.source === "static" ? -1 : 1);
  for (let f of order) {
    let twin = kept.find(
      (k) => k.file === f.file && // A finding that was already thrown out is no support for another one.
      k.verification.status === "refuted" == (f.verification.status === "refuted") && Math.abs(k.line - f.line) <= 1 && !(k.source === "static" && f.source === "static") && (similar(`${k.title} ${k.message}`, `${f.title} ${f.message}`) >= 0.35 || k.cwe && k.cwe === f.cwe)
    );
    if (!twin) {
      kept.push(f);
      continue;
    }
    for (let a of f.flaggedBy) twin.flaggedBy.includes(a) || twin.flaggedBy.push(a);
    twin.suggestion ??= f.suggestion, twin.confidence = Math.min(99, twin.confidence + 5);
  }
  return { findings: kept, merged: findings.length - kept.length };
}

// src/engine/graph.ts
var JS_EXT = ["", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".mts", ".cts", ".d.ts", ".vue", ".svelte", "/index.ts", "/index.tsx", "/index.js", "/index.jsx", "/index.mjs"], matchAll = (src, re) => [...src.matchAll(re)].map((m) => m[1] ?? m[2]).filter(Boolean), JS_IMPORT = /(?:^|[;}])[ \t]*(import|export)\s*(type\s+)?(?:[\w*{}\s,$]+?from\s*)?["']([^"'\n]+)["']|\b(require|import)\(\s*["']([^"'\n]+)["']/gm;
function importsOf(path, src) {
  let lang = langOf(path);
  if (lang === "js")
    return [...src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[ \t]*\/\/.*$/gm, "").matchAll(JS_IMPORT)].map((m) => ({ spec: m[3] ?? m[5], eager: !m[2] && m[4] !== "import" }));
  let specs = specifiers(path, src);
  if (lang !== "py") return specs.map((spec) => ({ spec, eager: !0 }));
  let atLoad = new Set(specifiers(path, src.replace(/^[ \t]+(from|import)\s.*$/gm, "")));
  return specs.map((spec) => ({ spec, eager: atLoad.has(spec) }));
}
function specifiers(path, src) {
  switch (langOf(path)) {
    case "py": {
      let out = [];
      for (let m of src.matchAll(/^\s*from\s+([.\w]+)\s+import\s+(\([^)]*\)|[^\n#]+)/gm)) {
        out.push(m[1]);
        for (let name of m[2].replace(/[()\n]/g, " ").split(",")) {
          let id = name.trim().split(/\s+/)[0];
          /^\w+$/.test(id) && out.push(m[1].endsWith(".") ? m[1] + id : `${m[1]}.${id}`);
        }
      }
      for (let m of src.matchAll(/^\s*import\s+([\w.]+(?:\s*,\s*[\w.]+)*)/gm)) out.push(...m[1].split(",").map((s) => s.trim()));
      return out;
    }
    case "go": {
      let block = [...src.matchAll(/^import\s*\(([\s\S]*?)\)/gm)].map((m) => m[1]).join(`
`);
      return [...matchAll(block, /"([^"]+)"/g), ...matchAll(src, /^import\s+(?:\w+\s+)?"([^"]+)"/gm)];
    }
    case "java":
      return matchAll(src, /^\s*import\s+(?:static\s+)?([\w.]+)/gm);
    case "c":
      return matchAll(src, /^\s*#\s*include\s*"([^"]+)"/gm);
    case "rust":
      return [...matchAll(src, /^\s*(?:pub\s+)?mod\s+(\w+)\s*;/gm).map((m) => `mod:${m}`), ...matchAll(src, /\buse\s+crate::([\w:]+)/g).map((m) => `crate:${m}`)];
    case "ruby":
      return matchAll(src, /^\s*require_relative\s+["']([^"']+)["']/gm);
    case "php":
      return matchAll(src, /^\s*use\s+([\w\\]+)/gm);
    default:
      return [];
  }
}
var parseJson = (text) => {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    try {
      return JSON.parse(text.replace(/("(?:[^"\\]|\\.)*")|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "$1").replace(/,(\s*[}\]])/g, "$1"));
    } catch {
      return null;
    }
  }
};
function makeResolver(files) {
  let has = (p) => p !== null && files.has(p), aliases = /* @__PURE__ */ new Map(), packages = /* @__PURE__ */ new Map(), goModules = [], goDirs = /* @__PURE__ */ new Map(), bySuffix = /* @__PURE__ */ new Map();
  for (let [path, content] of files) {
    let base = basename(path), dir = dirname(path);
    if (/^(tsconfig|jsconfig)(\.\w+)?\.json$/.test(base)) {
      let opts = parseJson(content)?.compilerOptions, baseDir = joinPath(dir, opts?.baseUrl ?? ".") ?? dir, own = Object.entries(opts?.paths ?? {}).filter(([, targets]) => Array.isArray(targets)).map(([key, targets]) => ({ prefix: key.replace(/\*$/, ""), exact: !key.endsWith("*"), targets: targets.map((t) => joinPath(baseDir, String(t).replace(/\*$/, "")) ?? "") }));
      own.length && aliases.set(dir, [...aliases.get(dir) ?? [], ...own].sort((a, b) => b.prefix.length - a.prefix.length));
    } else if (base === "package.json" && dir) {
      let name = parseJson(content)?.name;
      typeof name == "string" && packages.set(name, dir);
    } else if (base === "go.mod") {
      let m = /^module\s+(\S+)/m.exec(content);
      m && goModules.push({ module: m[1], dir });
    } else path.endsWith(".go") && !isTest(path) && goDirs.set(dir, [...goDirs.get(dir) ?? [], path]);
    if (/\.(py|java|kt|php)$/.test(path)) {
      let key = base;
      bySuffix.set(key, [...bySuffix.get(key) ?? [], path]);
    }
  }
  goModules = goModules.sort((a, b) => b.module.length - a.module.length);
  let js = (p) => {
    if (p === null) return null;
    for (let e of JS_EXT) if (has(p + e) && isSource(p + e)) return p + e;
    let swapped = p.replace(/\.([mc]?)jsx?$/, ".$1ts");
    if (swapped !== p) {
      for (let c of [swapped, `${swapped}x`]) if (has(c)) return c;
    }
    return null;
  }, suffix = (rel, from) => {
    let hits = (bySuffix.get(basename(rel)) ?? []).filter((p) => p === rel || p.endsWith(`/${rel}`));
    if (hits.length <= 1) return hits[0] ?? null;
    let shared = (p) => p.split("/").findIndex((s, i) => s !== from.split("/")[i]);
    return hits.sort((a, b) => shared(b) - shared(a) || a.length - b.length)[0];
  }, cache = /* @__PURE__ */ new Map();
  return (from, spec) => {
    let key = `${dirname(from)}\0${langOf(from)}\0${spec}`, hit = langOf(from) === "rust" ? void 0 : cache.get(key);
    return hit || cache.set(key, hit = locate(from, spec)), hit;
  };
  function locate(from, spec) {
    let dir = dirname(from), one = (p) => p ? [p] : [];
    switch (langOf(from)) {
      case "js": {
        let clean = spec.replace(/[?#].*$/, "");
        if (clean.startsWith(".")) return one(js(joinPath(dir, clean)));
        for (let at = dir, more = !0; more; at = dirname(at)) {
          more = at !== "";
          for (let a of aliases.get(at) ?? [])
            if (a.exact ? clean === a.prefix : clean.startsWith(a.prefix) && a.prefix !== "")
              for (let t of a.targets) {
                let hit = js(joinPath(t, clean.slice(a.prefix.length)));
                if (hit) return [hit];
              }
        }
        let pkg = clean.startsWith("@") ? clean.split("/").slice(0, 2).join("/") : clean.split("/")[0], root = packages.get(pkg);
        if (root !== void 0) {
          let rest = clean.slice(pkg.length + 1);
          return one(rest ? js(joinPath(root, rest)) ?? js(joinPath(root, `src/${rest}`)) : js(`${root}/src/index`) ?? js(`${root}/index`) ?? js(`${root}/src/main`));
        }
        return [];
      }
      case "py": {
        let dots = /^\.+/.exec(spec)?.[0].length ?? 0, rest = spec.slice(dots).replace(/\./g, "/");
        if (dots) {
          let base = dir;
          for (let i = 1; i < dots; i++) base = base ? dirname(base) : null;
          if (base === null) return [];
          let p = rest ? joinPath(base, rest) : base;
          return one([`${p}.py`, `${p}/__init__.py`].find((c) => has(c)) ?? null);
        }
        return one(suffix(`${rest}.py`, from) ?? suffixDir(rest));
      }
      case "go": {
        let mod = goModules.find((m) => spec === m.module || spec.startsWith(`${m.module}/`));
        return mod ? goDirs.get(joinPath(mod.dir, spec.slice(mod.module.length)) ?? "") ?? [] : [];
      }
      case "java": {
        let p = spec.replace(/\./g, "/");
        return one(suffix(`${p}.java`, from) ?? suffix(`${p}.kt`, from));
      }
      case "php":
        return one(suffix(`${spec.split("\\").slice(1).join("/")}.php`, from));
      case "c":
        return one([joinPath(dir, spec), spec, `include/${spec}`, `src/${spec}`].find((c) => has(c)) ?? null);
      case "ruby":
        return one([joinPath(dir, `${spec}.rb`), joinPath(dir, spec)].find((c) => has(c)) ?? null);
      case "rust": {
        let root = /^(.*?src)\//.exec(from)?.[1] ?? "src", [kind, value] = spec.split(/:(.*)/s);
        if (kind === "mod") {
          let own = /(^|\/)(mod|lib|main)\.rs$/.test(from) ? dir : from.replace(/\.rs$/, "");
          return one([`${own}/${value}.rs`, `${own}/${value}/mod.rs`].find((c) => has(c)) ?? null);
        }
        let parts = value.split("::").filter(Boolean);
        for (let n = parts.length; n > 0; n--) {
          let p = `${root}/${parts.slice(0, n).join("/")}`, hit = [`${p}.rs`, `${p}/mod.rs`].find((c) => has(c));
          if (hit) return [hit];
        }
        return [];
      }
      default:
        return [];
    }
  }
  function suffixDir(rel) {
    return (bySuffix.get("__init__.py") ?? []).find((p) => p === `${rel}/__init__.py` || p.endsWith(`/${rel}/__init__.py`)) ?? null;
  }
}
function buildGraph(files) {
  let contents = new Map(files.map((f) => [f.path, f.content])), resolve2 = makeResolver(contents), nodes = [], index = /* @__PURE__ */ new Map();
  for (let f of files)
    isSource(f.path) && !isGenerated(f.path) && (index.set(f.path, nodes.length), nodes.push({ path: f.path, out: [], in: [], eager: [], rank: 0, lines: f.content.split(`
`).length }));
  let edges = 0;
  return nodes.forEach((node, i) => {
    let seen = /* @__PURE__ */ new Set([i]), found = importsOf(node.path, contents.get(node.path)).sort((a, b) => Number(b.eager) - Number(a.eager));
    for (let { spec, eager } of found)
      for (let target of resolve2(node.path, spec)) {
        let j = index.get(target);
        j === void 0 || seen.has(j) || (seen.add(j), node.out.push(j), nodes[j].in.push(i), eager && node.eager.push(j), edges++);
      }
  }), pageRank(nodes), { nodes, index, edges };
}
function pageRank(nodes, damping = 0.85, rounds = 30) {
  let n = nodes.length;
  if (!n) return;
  let rank = new Float64Array(n).fill(1 / n);
  for (let r2 = 0; r2 < rounds; r2++) {
    let next = new Float64Array(n), dangling = 0;
    nodes.forEach((node, i) => {
      node.out.length || (dangling += rank[i]);
      for (let j of node.out) next[j] += rank[i] / node.out.length;
    });
    for (let i = 0; i < n; i++) next[i] = (1 - damping) / n + damping * (next[i] + dangling / n);
    rank = next;
  }
  let max = Math.max(...rank);
  nodes.forEach((node, i) => node.rank = rank[i] / max);
}
function blastRadius(graph, changed, maxDepth = 3, limit = 120) {
  let depth = /* @__PURE__ */ new Map(), frontier = [];
  for (let p of changed) {
    let i = graph.index.get(p);
    i !== void 0 && (depth.set(i, { d: 0 }), frontier.push(i));
  }
  for (let d = 1; d <= maxDepth && frontier.length; d++) {
    let next = [];
    for (let i of frontier)
      for (let j of graph.nodes[i].in)
        depth.has(j) || (depth.set(j, { d, via: i }), next.push(j));
    frontier = next;
  }
  let nodes = [...depth].sort((a, b) => a[1].d - b[1].d || graph.nodes[b[0]].rank - graph.nodes[a[0]].rank).map(([i, v]) => ({ path: graph.nodes[i].path, depth: v.d, via: v.via === void 0 ? void 0 : graph.nodes[v.via].path }));
  return { indexedFiles: graph.nodes.length, nodes: nodes.slice(0, limit), total: nodes.filter((x) => x.depth > 0).length };
}
function findCycles(graph) {
  let n = graph.nodes.length, order = new Int32Array(n).fill(-1), low = new Int32Array(n), onStack = new Uint8Array(n), stack = [], out = [], counter = 0;
  for (let root = 0; root < n; root++) {
    if (order[root] !== -1) continue;
    let work = [[root, 0]];
    for (; work.length; ) {
      let frame = work[work.length - 1], [v, edge] = frame;
      edge === 0 && (order[v] = low[v] = counter++, stack.push(v), onStack[v] = 1);
      let next = graph.nodes[v].eager[edge];
      if (next !== void 0) {
        frame[1]++, order[next] === -1 ? work.push([next, 0]) : onStack[next] && (low[v] = Math.min(low[v], order[next]));
        continue;
      }
      if (work.pop(), work.length) {
        let parent = work[work.length - 1][0];
        low[parent] = Math.min(low[parent], low[v]);
      }
      if (low[v] === order[v]) {
        let group = [], w;
        do
          w = stack.pop(), onStack[w] = 0, group.push(graph.nodes[w].path);
        while (w !== v);
        group.length > 1 && out.push(group.reverse());
      }
    }
  }
  return out.sort((a, b) => b.length - a.length);
}

// node_modules/@babel/parser/lib/index.js
var Position = class {
  constructor(line, col, index) {
    this.line = void 0, this.column = void 0, index !== void 0 && (this.index = void 0), this.line = line, this.column = col, index !== void 0 && (this.index = index);
  }
}, SourceLocation = class {
  start;
  end;
  filename;
  identifierName;
  constructor(start, end) {
    this.start = start, this.end = end;
  }
};
function createPositionWithColumnOffset(position, columnOffset) {
  let {
    line,
    column,
    index
  } = position;
  return new Position(line, column + columnOffset, index + columnOffset);
}
var code = "BABEL_PARSER_SOURCETYPE_MODULE_REQUIRED", ModuleErrors = {
  ImportMetaOutsideModule: {
    message: `import.meta may appear only with 'sourceType: "module"'`,
    code
  },
  ImportOutsideModule: {
    message: `'import' and 'export' may appear only with 'sourceType: "module"'`,
    code
  }
}, NodeDescriptions = {
  ArrayPattern: "array destructuring pattern",
  AssignmentExpression: "assignment expression",
  AssignmentPattern: "assignment expression",
  ArrowFunctionExpression: "arrow function expression",
  ConditionalExpression: "conditional expression",
  CatchClause: "catch clause",
  ForOfStatement: "for-of statement",
  ForInStatement: "for-in statement",
  ForStatement: "for-loop",
  FormalParameters: "function parameter list",
  Identifier: "identifier",
  ImportSpecifier: "import specifier",
  ImportDefaultSpecifier: "import default specifier",
  ImportNamespaceSpecifier: "import namespace specifier",
  ObjectPattern: "object destructuring pattern",
  ParenthesizedExpression: "parenthesized expression",
  RestElement: "rest element",
  UpdateExpression: {
    true: "prefix operation",
    false: "postfix operation"
  },
  VariableDeclarator: "variable declaration",
  YieldExpression: "yield expression"
}, toNodeDescription = (node) => node.type === "UpdateExpression" ? NodeDescriptions.UpdateExpression[`${node.prefix}`] : NodeDescriptions[node.type], StandardErrors = {
  AccessorIsGenerator: ({
    kind
  }) => `A ${kind}ter cannot be a generator.`,
  ArgumentsInClass: "'arguments' is only allowed in functions and class methods.",
  AsyncFunctionInSingleStatementContext: "Async functions can only be declared at the top level or inside a block.",
  AwaitBindingIdentifier: "Can not use 'await' as identifier inside an async function.",
  AwaitBindingIdentifierInStaticBlock: "Can not use 'await' as identifier inside a static block.",
  AwaitExpressionFormalParameter: "'await' is not allowed in async function parameters.",
  AwaitUsingNotInAsyncContext: "'await using' is only allowed within async functions and at the top levels of modules.",
  AwaitNotInAsyncContext: "'await' is only allowed within async functions and at the top levels of modules.",
  BadGetterArity: "A 'get' accessor must not have any formal parameters.",
  BadSetterArity: "A 'set' accessor must have exactly one formal parameter.",
  BadSetterRestParameter: "A 'set' accessor function argument must not be a rest parameter.",
  ConstructorClassField: "Classes may not have a field named 'constructor'.",
  ConstructorClassPrivateField: "Classes may not have a private field named '#constructor'.",
  ConstructorIsAccessor: "Class constructor may not be an accessor.",
  ConstructorIsAsync: "Constructor can't be an async function.",
  ConstructorIsGenerator: "Constructor can't be a generator.",
  DeclarationMissingInitializer: ({
    kind
  }) => `Missing initializer in ${kind} declaration.`,
  DecoratorArgumentsOutsideParentheses: "Decorator arguments must be moved inside parentheses: use '@(decorator(args))' instead of '@(decorator)(args)'.",
  DecoratorsBeforeAfterExport: "Decorators can be placed *either* before or after the 'export' keyword, but not in both locations at the same time.",
  DecoratorConstructor: "Decorators can't be used with a constructor. Did you mean '@dec class { ... }'?",
  DecoratorSemicolon: "Decorators must not be followed by a semicolon.",
  DecoratorStaticBlock: "Decorators can't be used with a static block.",
  DeferImportRequiresNamespace: 'Only `import defer * as x from "./module"` is valid.',
  DeferExportInvalidAll: '`export defer * from "./module"` is invalid. Explicitly list the re-exported names.',
  DeletePrivateField: "Deleting a private field is not allowed.",
  DestructureNamedImport: "ES2015 named imports do not destructure. Use another statement for destructuring after the import.",
  DuplicateConstructor: "Duplicate constructor in the same class.",
  DuplicateDefaultExport: "Only one default export allowed per module.",
  DuplicateExport: ({
    exportName
  }) => `\`${exportName}\` has already been exported. Exported identifiers must be unique.`,
  DuplicateProto: "Redefinition of __proto__ property.",
  DuplicateRegExpFlags: "Duplicate regular expression flag.",
  ElementAfterRest: "Rest element must be last element.",
  EscapedCharNotAnIdentifier: "Invalid Unicode escape.",
  ExportBindingIsString: ({
    localName,
    exportName,
    typeModifierIn
  }) => `A string literal cannot be used as an exported binding without \`from\`.
- Did you mean \`export ${typeModifierIn === "declaration" ? "type " : ""}{ ${typeModifierIn === "specifier" ? "type " : ""}'${localName}' as '${exportName}' } from 'some-module'\`?`,
  ExportDefaultFromAsIdentifier: "'from' is not allowed as an identifier after 'export default'.",
  FilteredNamespaceDuplicateName: ({
    name
  }) => `Duplicate name '${name}' in filtered namespace.`,
  FilteredNamespaceRename: "Names in a filtered namespace cannot be renamed using `as`.",
  FilteredNamespaceTypeModifier: "Names in a filtered namespace cannot have a type modifier.",
  ForInOfLoopInitializer: ({
    type
  }) => `'${type === "ForInStatement" ? "for-in" : "for-of"}' loop variable declaration may not have an initializer.`,
  ForInUsing: "For-in loop may not start with 'using' declaration.",
  ForOfAsync: "The left-hand side of a for-of loop may not be 'async'.",
  ForOfLet: "The left-hand side of a for-of loop may not start with 'let'.",
  GeneratorInSingleStatementContext: "Generators can only be declared at the top level or inside a block.",
  IllegalBreakContinue: ({
    type
  }) => `Unsyntactic ${type === "BreakStatement" ? "break" : "continue"}.`,
  IllegalLanguageModeDirective: "Illegal 'use strict' directive in function with non-simple parameter list.",
  IllegalReturn: "'return' outside of function.",
  ImportBindingIsString: ({
    importName
  }) => `A string literal cannot be used as an imported binding.
- Did you mean \`import { "${importName}" as foo }\`?`,
  ImportCallArity: ({
    phase,
    sync
  }) => `\`import${phase ? `.${phase}` : sync ? ".sync" : ""}()\` requires exactly one or two arguments.`,
  ImportCallNotNewExpression: ({
    phase,
    sync
  }) => `Cannot use new with import${phase ? `.${phase}` : sync ? ".sync" : ""}().`,
  ImportCallSpreadArgument: ({
    phase,
    sync
  }) => `\`...\` is not allowed in \`import${phase ? `.${phase}` : sync ? ".sync" : ""}()\`.`,
  IncompatibleRegExpUVFlags: "The 'u' and 'v' regular expression flags cannot be enabled at the same time.",
  InvalidBigIntLiteral: "Invalid BigIntLiteral.",
  InvalidCodePoint: "Code point out of bounds.",
  InvalidCoverDiscardElement: "'void' must be followed by an expression when not used in a binding position.",
  InvalidCoverInitializedName: "Invalid shorthand property initializer.",
  InvalidDigit: ({
    radix
  }) => `Expected number in radix ${radix}.`,
  InvalidEscapeSequence: "Bad character escape sequence.",
  InvalidEscapeSequenceTemplate: "Invalid escape sequence in template.",
  InvalidEscapedReservedWord: ({
    reservedWord
  }) => `Escape sequence in keyword ${reservedWord}.`,
  InvalidIdentifier: ({
    identifierName
  }) => `Invalid identifier ${identifierName}.`,
  InvalidLhs: ({
    ancestor
  }) => `Invalid left-hand side in ${toNodeDescription(ancestor)}.`,
  InvalidLhsBinding: ({
    ancestor
  }) => `Binding invalid left-hand side in ${toNodeDescription(ancestor)}.`,
  InvalidLhsOptionalChaining: ({
    ancestor
  }) => `Invalid optional chaining in the left-hand side of ${toNodeDescription(ancestor)}.`,
  InvalidOrMissingExponent: "Floating-point numbers require a valid exponent after the 'e'.",
  InvalidOrUnexpectedToken: ({
    unexpected
  }) => `Unexpected character '${unexpected}'.`,
  InvalidParenthesizedAssignment: "Invalid parenthesized assignment pattern.",
  InvalidPrivateFieldResolution: ({
    identifierName
  }) => `Private name #${identifierName} is not defined.`,
  InvalidPropertyBindingPattern: "Binding member expression.",
  InvalidRestAssignmentPattern: "Invalid rest operator's argument.",
  LabelRedeclaration: ({
    labelName
  }) => `Label '${labelName}' is already declared.`,
  LetInLexicalBinding: "'let' is disallowed as a lexically bound name.",
  LineTerminatorBeforeArrow: "No line break is allowed before '=>'.",
  MalformedRegExpFlags: "Invalid regular expression flag.",
  MissingClassName: "A class name is required.",
  MissingEqInAssignment: "Only '=' operator can be used for specifying default value.",
  MissingSemicolon: "Missing semicolon.",
  MissingPlugin: ({
    missingPlugin
  }) => `This experimental syntax requires enabling the parser plugin: ${missingPlugin.map((name) => JSON.stringify(name)).join(", ")}.`,
  MissingOneOfPlugins: ({
    missingPlugin
  }) => `This experimental syntax requires enabling one of the following parser plugin(s): ${missingPlugin.map((name) => JSON.stringify(name)).join(", ")}.`,
  MissingUnicodeEscape: "Expecting Unicode escape sequence \\uXXXX.",
  MixingCoalesceWithLogical: "Nullish coalescing operator(??) requires parens when mixing with logical operators.",
  ModuleAttributeInvalidValue: "Only string literals are allowed as module attribute values.",
  ModuleAttributesWithDuplicateKeys: ({
    key
  }) => `Duplicate key "${key}" is not allowed in module attributes.`,
  ModuleExportNameHasLoneSurrogate: ({
    surrogateCharCode
  }) => `An export name cannot include a lone surrogate, found '\\u${surrogateCharCode.toString(16)}'.`,
  ModuleExportUndefined: ({
    localName
  }) => `Export '${localName}' is not defined.`,
  MultipleDefaultsInSwitch: "Multiple default clauses.",
  NewlineAfterThrow: "Illegal newline after throw.",
  NoCatchOrFinally: "Missing catch or finally clause.",
  NumberIdentifier: "Identifier directly after number.",
  NumericSeparatorInEscapeSequence: "Numeric separators are not allowed inside unicode escape sequences or hex escape sequences.",
  ObsoleteAwaitStar: "'await*' has been removed from the async functions proposal. Use Promise.all() instead.",
  OptionalChainingNoNew: "Constructors in/after an Optional Chain are not allowed.",
  OptionalChainingNoTemplate: "Tagged Template Literals are not allowed in optionalChain.",
  OverrideOnConstructor: "'override' modifier cannot appear on a constructor declaration.",
  ParamDupe: "Argument name clash.",
  PatternHasAccessor: "Object pattern can't contain getter or setter.",
  PatternHasMethod: "Object pattern can't contain methods.",
  PrivateInExpectedIn: ({
    identifierName
  }) => `Private names are only allowed in property accesses (\`obj.#${identifierName}\`) or in \`in\` expressions (\`#${identifierName} in obj\`).`,
  PrivateNameRedeclaration: ({
    identifierName
  }) => `Duplicate private name #${identifierName}.`,
  RestTrailingComma: "Unexpected trailing comma after rest element.",
  SloppyFunction: "In non-strict mode code, functions can only be declared at top level or inside a block.",
  SloppyFunctionAnnexB: "In non-strict mode code, functions can only be declared at top level, inside a block, or as the body of an if statement.",
  SourcePhaseImportRequiresDefault: 'Only `import source x from "./module"` is valid.',
  StaticPrototype: "Classes may not have static property named prototype.",
  SuperCallNotNewExpression: "Cannot use new with super(...).",
  SuperNotAllowed: "`super()` is only valid inside a class constructor of a subclass. Maybe a typo in the method name ('constructor') or not extending another class?",
  SuperPrivateField: "Private fields can't be accessed on super.",
  TrailingDecorator: "Decorators must be attached to a class element.",
  UnexpectedArgumentPlaceholder: "Unexpected argument placeholder.",
  UnexpectedDigitAfterHash: "Unexpected digit after hash token.",
  UnexpectedImportExport: "'import' and 'export' may only appear at the top level.",
  UnexpectedKeyword: ({
    keyword
  }) => `Unexpected keyword '${keyword}'.`,
  UnexpectedLeadingDecorator: "Leading decorators must be attached to a class declaration.",
  UnexpectedLexicalDeclaration: "Lexical declaration cannot appear in a single-statement context.",
  UnexpectedNewTarget: "`new.target` can only be used in functions or class properties.",
  UnexpectedNumericSeparator: "A numeric separator is only allowed between two digits.",
  UnexpectedPrivateField: "Unexpected private name.",
  UnexpectedReservedWord: ({
    reservedWord
  }) => `Unexpected reserved word '${reservedWord}'.`,
  UnexpectedSuper: "'super' is only allowed in object methods and classes.",
  UnexpectedToken: ({
    expected,
    unexpected
  }) => `Unexpected token${unexpected ? ` '${unexpected}'.` : ""}${expected ? `, expected "${expected}"` : ""}`,
  UnexpectedTokenUnaryExponentiation: "Illegal expression. Wrap left hand side or entire exponentiation in parentheses.",
  UnexpectedUsingDeclaration: "Using declaration cannot appear in the top level when source type is `script` or in the bare case statement.",
  UnexpectedVoidPattern: "Unexpected void binding.",
  UnsupportedDecoratorExport: "A decorated export must export a class declaration.",
  UnsupportedDefaultExport: "Only expressions, functions or classes are allowed as the `default` export.",
  UnsupportedImport: "`import` can only be used in `import()` or `import.meta`.",
  UnsupportedMetaProperty: ({
    target,
    onlyValidPropertyName
  }) => `The only valid meta property for ${target} is ${target}.${onlyValidPropertyName}.`,
  UnsupportedParameterDecorator: "Decorators cannot be used to decorate parameters.",
  UnsupportedPropertyDecorator: "Decorators cannot be used to decorate object literal properties.",
  UnsupportedSuper: "'super' can only be used with function calls (i.e. super()) or in property accesses (i.e. super.prop or super[prop]).",
  UnterminatedComment: "Unterminated comment.",
  UnterminatedRegExp: "Unterminated regular expression.",
  UnterminatedString: "Unterminated string constant.",
  UnterminatedTemplate: "Unterminated template.",
  UsingDeclarationExport: "Using declaration cannot be exported.",
  UsingDeclarationHasBindingPattern: "Using declaration cannot have destructuring patterns.",
  VarRedeclaration: ({
    identifierName
  }) => `Identifier '${identifierName}' has already been declared.`,
  VoidPatternCatchClauseParam: "A void binding can not be the catch clause parameter. Use `try { ... } catch { ... }` if you want to discard the caught error.",
  VoidPatternInitializer: "A void binding may not have an initializer.",
  YieldBindingIdentifier: "Can not use 'yield' as identifier inside a generator.",
  YieldInParameter: "Yield expression is not allowed in formal parameters.",
  YieldNotInGeneratorFunction: "'yield' is only allowed within generator functions.",
  ZeroDigitNumericSeparator: "Numeric separator can not be used after leading 0."
}, StrictModeErrors = {
  StrictDelete: "Deleting local variable in strict mode.",
  StrictEvalArguments: ({
    referenceName
  }) => `Assigning to '${referenceName}' in strict mode.`,
  StrictEvalArgumentsBinding: ({
    bindingName
  }) => `Binding '${bindingName}' in strict mode.`,
  StrictFunction: "In strict mode code, functions can only be declared at top level or inside a block.",
  StrictNumericEscape: "The only valid numeric escape in strict mode is '\\0'.",
  StrictOctalLiteral: "Legacy octal literals are not allowed in strict mode.",
  StrictWith: "'with' in strict mode."
}, ParseExpressionErrors = {
  ParseExpressionEmptyInput: "Unexpected parseExpression() input: The input is empty or contains only comments.",
  ParseExpressionExpectsEOF: ({
    unexpected
  }) => `Unexpected parseExpression() input: The input should contain exactly one expression, but the first expression is followed by the unexpected character \`${String.fromCodePoint(unexpected)}\`.`
}, UnparenthesizedPipeBodyDescriptions = /* @__PURE__ */ new Set(["ArrowFunctionExpression", "AssignmentExpression", "ConditionalExpression", "YieldExpression"]), PipelineOperatorErrors = {
  PipeTopicRequiresHackPipes: 'Topic references are only supported when using the `"proposal": "hack"` version of the pipeline proposal.',
  PipeTopicUnbound: "Topic reference is unbound; it must be inside a pipe body.",
  PipeTopicUnconfiguredToken: ({
    token
  }) => `Invalid topic token ${token}. In order to use ${token} as a topic reference, the pipelineOperator plugin must be configured with { "proposal": "hack", "topicToken": "${token}" }.`,
  PipeTopicUnused: "Hack-style pipe body does not contain a topic reference; Hack-style pipes must use topic at least once.",
  PipeUnparenthesizedBody: ({
    type
  }) => `Hack-style pipe body cannot be an unparenthesized ${toNodeDescription({
    type
  })}; please wrap it in parentheses.`,
  PipelineUnparenthesized: "Cannot mix binary operator with solo-await F#-style pipeline. Please wrap the pipeline in parentheses."
}, FunctionBindErrors = {
  UnsupportedBind: "Binding should be performed on object property.",
  UnsupportedBindRHS: "The right-hand side of binding can not be super or import."
};
function defineHidden(obj, key, value) {
  Object.defineProperty(obj, key, {
    enumerable: !1,
    configurable: !0,
    value
  });
}
function toParseErrorConstructor({
  toMessage,
  code: code2,
  reasonCode,
  syntaxPlugin
}) {
  let hasMissingPlugin = reasonCode === "MissingPlugin" || reasonCode === "MissingOneOfPlugins";
  return function constructor(loc, pos, details) {
    let error = new SyntaxError();
    return error.code = code2, error.reasonCode = reasonCode, error.loc = loc, error.pos = pos, error.syntaxPlugin = syntaxPlugin, hasMissingPlugin && (error.missingPlugin = details.missingPlugin), defineHidden(error, "clone", function(overrides = {}) {
      let {
        line,
        column,
        index = pos
      } = overrides.loc ?? loc;
      return constructor(new Position(line, column), index, {
        ...details,
        ...overrides.details
      });
    }), defineHidden(error, "details", details), Object.defineProperty(error, "message", {
      configurable: !0,
      get() {
        let message = `${toMessage(details)} (${loc.line}:${loc.column})`;
        return this.message = message, message;
      },
      set(value) {
        Object.defineProperty(this, "message", {
          value,
          writable: !0
        });
      }
    }), error;
  };
}
function ParseErrorEnum(argument, syntaxPlugin) {
  if (Array.isArray(argument))
    return (parseErrorTemplates) => ParseErrorEnum(parseErrorTemplates, argument[0]);
  let ParseErrorConstructors = {};
  for (let reasonCode of Object.keys(argument)) {
    let template = argument[reasonCode], {
      message,
      ...rest
    } = typeof template == "string" ? {
      message: () => template
    } : typeof template == "function" ? {
      message: template
    } : template, toMessage = typeof message == "string" ? () => message : message;
    ParseErrorConstructors[reasonCode] = toParseErrorConstructor({
      code: "BABEL_PARSER_SYNTAX_ERROR",
      reasonCode,
      toMessage,
      ...syntaxPlugin ? {
        syntaxPlugin
      } : {},
      ...rest
    });
  }
  return ParseErrorConstructors;
}
var Errors = {
  ...ParseErrorEnum(ModuleErrors),
  ...ParseErrorEnum(StandardErrors),
  ...ParseErrorEnum(StrictModeErrors),
  ...ParseErrorEnum(ParseExpressionErrors),
  ...ParseErrorEnum`pipelineOperator`(PipelineOperatorErrors),
  ...ParseErrorEnum`functionBind`(FunctionBindErrors)
};
function createDefaultOptions() {
  return {
    sourceType: "script",
    sourceFilename: void 0,
    startIndex: 0,
    startColumn: 0,
    startLine: 1,
    allowAwaitOutsideFunction: !1,
    allowReturnOutsideFunction: !1,
    allowNewTargetOutsideFunction: !1,
    allowImportExportEverywhere: !1,
    allowSuperOutsideMethod: !1,
    allowUndeclaredExports: !1,
    allowYieldOutsideFunction: !1,
    plugins: [],
    strictMode: void 0,
    ranges: !1,
    locations: !0,
    tokens: !1,
    createImportExpressions: !0,
    createParenthesizedExpressions: !1,
    errorRecovery: !1,
    attachComment: !0,
    annexB: !0
  };
}
function getOptions(opts) {
  let options = createDefaultOptions();
  if (opts == null)
    return options;
  if (opts.annexB != null && opts.annexB !== !1)
    throw new Error("The `annexB` option can only be set to `false`.");
  for (let key of Object.keys(options))
    opts[key] != null && (options[key] = opts[key]);
  if (options.startLine === 1)
    opts.startIndex == null && options.startColumn > 0 ? options.startIndex = options.startColumn : opts.startColumn == null && options.startIndex > 0 && (options.startColumn = options.startIndex);
  else if (opts.startColumn == null || opts.startIndex == null)
    throw new Error("With a `startLine > 1` you must also specify `startIndex` and `startColumn`.");
  if (options.sourceType === "commonjs") {
    if (opts.allowAwaitOutsideFunction != null)
      throw new Error("The `allowAwaitOutsideFunction` option cannot be used with `sourceType: 'commonjs'`.");
    if (opts.allowReturnOutsideFunction != null)
      throw new Error("`sourceType: 'commonjs'` implies `allowReturnOutsideFunction: true`, please remove the `allowReturnOutsideFunction` option or use `sourceType: 'script'`.");
    if (opts.allowNewTargetOutsideFunction != null)
      throw new Error("`sourceType: 'commonjs'` implies `allowNewTargetOutsideFunction: true`, please remove the `allowNewTargetOutsideFunction` option or use `sourceType: 'script'`.");
  }
  return options;
}
var estree = (superClass) => class extends superClass {
  createPosition(loc) {
    return new Position(loc.line, loc.column);
  }
  parse() {
    let file = super.parse();
    return this.optionFlags & 512 && (file.tokens = file.tokens.map(function(token) {
      let {
        start,
        end
      } = token.loc;
      return token.loc.start = new Position(start.line, start.column), token.loc.end = new Position(end.line, end.column), token;
    })), file;
  }
  parseRegExpLiteral({
    pattern,
    flags
  }) {
    let regex = null;
    try {
      regex = new RegExp(pattern, flags);
    } catch {
    }
    let node = this.estreeParseLiteral(regex);
    return node.regex = {
      pattern,
      flags
    }, node;
  }
  parseBigIntLiteral(value) {
    let bigInt;
    try {
      bigInt = BigInt(value);
    } catch {
      bigInt = null;
    }
    let node = this.estreeParseLiteral(bigInt);
    return node.bigint = node.value !== null ? String(node.value) : value, node;
  }
  estreeParseLiteral(value) {
    return this.parseLiteral(value, "Literal");
  }
  parseStringLiteral(value) {
    return this.estreeParseLiteral(value);
  }
  parseNumericLiteral(value) {
    return this.estreeParseLiteral(value);
  }
  parseNullLiteral() {
    return this.estreeParseLiteral(null);
  }
  parseBooleanLiteral(value) {
    return this.estreeParseLiteral(value);
  }
  estreeParseChainExpression(node, endNode) {
    let chain = this.startNodeAtNode(node);
    return chain.expression = node, this.finishNodeAtNode(chain, "ChainExpression", endNode);
  }
  directiveToStmt(directive) {
    let expression = directive.value;
    delete directive.value, this.castNodeTo(expression, "Literal"), expression.raw = expression.extra.raw, expression.value = expression.extra.expressionValue;
    let stmt = this.castNodeTo(directive, "ExpressionStatement");
    return stmt.expression = expression, stmt.directive = expression.extra.rawValue, delete expression.extra, stmt;
  }
  fillOptionalPropertiesForTSESLint(node) {
  }
  cloneEstreeStringLiteral(node) {
    let {
      start,
      end,
      loc,
      range,
      raw,
      value
    } = node, cloned = Object.create(node.constructor.prototype);
    return cloned.type = "Literal", cloned.start = start, cloned.end = end, cloned.loc = loc, cloned.range = range, cloned.raw = raw, cloned.value = value, cloned;
  }
  initFunction(node, isAsync) {
    super.initFunction(node, isAsync), node.expression = !1;
  }
  checkDeclaration(node) {
    node != null && this.isObjectProperty(node) ? this.checkDeclaration(node.value) : super.checkDeclaration(node);
  }
  getObjectOrClassMethodParams(method) {
    return method.value.params;
  }
  isValidDirective(stmt) {
    return stmt.type === "ExpressionStatement" && stmt.expression.type === "Literal" && typeof stmt.expression.value == "string" && !stmt.expression.extra?.parenthesized;
  }
  parseBlockBody(node, allowDirectives, topLevel, end) {
    let hasStrictModeDirective = super.parseBlockBody(node, allowDirectives, topLevel, end), directiveStatements = node.directives.map((d) => this.directiveToStmt(d));
    return node.body = directiveStatements.concat(node.body), delete node.directives, hasStrictModeDirective;
  }
  parsePrivateName() {
    let node = super.parsePrivateName();
    return this.convertPrivateNameToPrivateIdentifier(node);
  }
  convertPrivateNameToPrivateIdentifier(node) {
    let name = super.getPrivateNameSV(node);
    return delete node.id, node.name = name, this.castNodeTo(node, "PrivateIdentifier");
  }
  isPrivateName(node) {
    return node.type === "PrivateIdentifier";
  }
  getPrivateNameSV(node) {
    return node.name;
  }
  parseLiteral(value, type) {
    let node = super.parseLiteral(value, type);
    return node.raw = node.extra.raw, delete node.extra, node;
  }
  parseFunctionBody(node, allowExpression, isMethod = !1) {
    super.parseFunctionBody(node, allowExpression, isMethod), node.expression = node.body.type !== "BlockStatement";
  }
  parseMethod(node, isGenerator, isAsync, isConstructor, allowDirectSuper, type, inClassScope = !1) {
    let funcNode = this.startNode();
    funcNode.kind = node.kind, funcNode = super.parseMethod(funcNode, isGenerator, isAsync, isConstructor, allowDirectSuper, type, inClassScope), delete funcNode.kind;
    let {
      typeParameters
    } = node;
    typeParameters && (delete node.typeParameters, funcNode.typeParameters = typeParameters, this.resetStartLocationFromNode(funcNode, typeParameters));
    let valueNode = this.castNodeTo(funcNode, this.hasPlugin("typescript") && !funcNode.body ? "TSEmptyBodyFunctionExpression" : "FunctionExpression");
    return node.value = valueNode, type === "ClassPrivateMethod" && (node.computed = !1), this.hasPlugin("typescript") && node.abstract ? (delete node.abstract, this.finishNode(node, "TSAbstractMethodDefinition")) : type === "ObjectMethod" ? (node.kind === "method" && (node.kind = "init"), node.shorthand = !1, this.finishNode(node, "Property")) : this.finishNode(node, "MethodDefinition");
  }
  nameIsConstructor(key) {
    return key.type === "Literal" ? key.value === "constructor" : super.nameIsConstructor(key);
  }
  parseClassProperty(...args) {
    let propertyNode = super.parseClassProperty(...args);
    return propertyNode.abstract && this.hasPlugin("typescript") ? (delete propertyNode.abstract, this.castNodeTo(propertyNode, "TSAbstractPropertyDefinition")) : this.castNodeTo(propertyNode, "PropertyDefinition"), propertyNode;
  }
  parseClassPrivateProperty(...args) {
    let propertyNode = super.parseClassPrivateProperty(...args);
    return propertyNode.abstract && this.hasPlugin("typescript") ? this.castNodeTo(propertyNode, "TSAbstractPropertyDefinition") : this.castNodeTo(propertyNode, "PropertyDefinition"), propertyNode.computed = !1, propertyNode;
  }
  parseClassAccessorProperty(node) {
    let accessorPropertyNode = super.parseClassAccessorProperty(node);
    return accessorPropertyNode.abstract && this.hasPlugin("typescript") ? (delete accessorPropertyNode.abstract, this.castNodeTo(accessorPropertyNode, "TSAbstractAccessorProperty")) : this.castNodeTo(accessorPropertyNode, "AccessorProperty"), accessorPropertyNode;
  }
  parseObjectProperty(prop, startLoc, isPattern, refExpressionErrors) {
    let node = super.parseObjectProperty(prop, startLoc, isPattern, refExpressionErrors);
    return node && (node.kind = "init", this.castNodeTo(node, "Property")), node;
  }
  finishObjectProperty(node) {
    return node.kind = "init", this.finishNode(node, "Property");
  }
  isValidLVal(type, disallowCallExpression, isUnparenthesizedInAssign, binding) {
    return type === "Property" ? "value" : super.isValidLVal(type, disallowCallExpression, isUnparenthesizedInAssign, binding);
  }
  isAssignable(node, isBinding) {
    return node != null && this.isObjectProperty(node) ? this.isAssignable(node.value, isBinding) : super.isAssignable(node, isBinding);
  }
  toAssignable(node, isLHS = !1) {
    if (node != null && this.isObjectProperty(node)) {
      let {
        key,
        value
      } = node;
      this.isPrivateName(key) && this.classScope.usePrivateName(this.getPrivateNameSV(key), key.start), this.toAssignable(value, isLHS);
    } else
      super.toAssignable(node, isLHS);
  }
  toAssignableObjectExpressionProp(prop, isLast, isLHS) {
    prop.type === "Property" && (prop.kind === "get" || prop.kind === "set") ? this.raise(Errors.PatternHasAccessor, prop.key) : prop.type === "Property" && prop.method ? this.raise(Errors.PatternHasMethod, prop.key) : super.toAssignableObjectExpressionProp(prop, isLast, isLHS);
  }
  finishCallExpression(unfinished, optional) {
    let node = super.finishCallExpression(unfinished, optional);
    return node.callee.type === "Import" ? (this.castNodeTo(node, "ImportExpression"), node.source = node.arguments[0], node.options = node.arguments[1] ?? null, delete node.arguments, delete node.callee) : node.type === "OptionalCallExpression" ? this.castNodeTo(node, "CallExpression") : node.optional = !1, node;
  }
  parseExport(unfinished, decorators) {
    let exportStartLoc = this.state.lastTokStartLoc, node = super.parseExport(unfinished, decorators);
    switch (node.type) {
      case "ExportAllDeclaration":
        node.exported = null;
        break;
      case "ExportNamedDeclaration":
        node.specifiers.length === 1 && node.specifiers[0].type === "ExportNamespaceSpecifier" && !node.specifiers[0].exportsFilter && (this.castNodeTo(node, "ExportAllDeclaration"), node.exported = node.specifiers[0].exported, delete node.specifiers);
      case "ExportDefaultDeclaration":
        {
          let {
            declaration
          } = node;
          declaration?.type === "ClassDeclaration" && declaration.decorators?.length > 0 && declaration.start === node.start && this.resetStartLocation(node, exportStartLoc);
        }
        break;
    }
    return node;
  }
  stopParseSubscript(base, state) {
    let node = super.stopParseSubscript(base, state);
    return state.optionalChainMember ? this.estreeParseChainExpression(node, base) : node;
  }
  parseMember(base, startLoc, state, computed, optional) {
    let node = super.parseMember(base, startLoc, state, computed, optional);
    return node.type === "OptionalMemberExpression" ? this.castNodeTo(node, "MemberExpression") : node.optional = !1, node;
  }
  isOptionalMemberExpression(node) {
    return node.type === "ChainExpression" ? node.expression.type === "MemberExpression" : super.isOptionalMemberExpression(node);
  }
  hasPropertyAsPrivateName(node) {
    return node.type === "ChainExpression" && (node = node.expression), super.hasPropertyAsPrivateName(node);
  }
  isObjectProperty(node) {
    return node.type === "Property" && node.kind === "init" && !node.method;
  }
  isObjectMethod(node) {
    return node.type === "Property" && (node.method || node.kind === "get" || node.kind === "set");
  }
  castNodeTo(node, type) {
    let result = super.castNodeTo(node, type);
    return this.fillOptionalPropertiesForTSESLint(result), result;
  }
  cloneIdentifier(node) {
    let cloned = super.cloneIdentifier(node);
    return this.fillOptionalPropertiesForTSESLint(cloned), cloned;
  }
  cloneStringLiteral(node) {
    return node.type === "Literal" ? this.cloneEstreeStringLiteral(node) : super.cloneStringLiteral(node);
  }
  finishNode(node, type) {
    let result = super.finishNode(node, type);
    return this.fillOptionalPropertiesForTSESLint(result), result;
  }
}, beforeExpr = !0, startsExpr = !0, isLoop = !0, isAssign = !0, prefix = !0, postfix = !0, ExportedTokenType = class {
  label;
  keyword;
  beforeExpr;
  startsExpr;
  rightAssociative;
  isLoop;
  isAssign;
  prefix;
  postfix;
  binop;
  constructor(label, conf = {}) {
    this.label = label, this.keyword = conf.keyword, this.beforeExpr = !!conf.beforeExpr, this.startsExpr = !!conf.startsExpr, this.rightAssociative = !!conf.rightAssociative, this.isLoop = !!conf.isLoop, this.isAssign = !!conf.isAssign, this.prefix = !!conf.prefix, this.postfix = !!conf.postfix, this.binop = conf.binop != null ? conf.binop : null;
  }
}, keywords$1 = /* @__PURE__ */ new Map();
function createKeyword(name, options = {}) {
  options.keyword = name;
  let token = createToken(name, options);
  return keywords$1.set(name, token), token;
}
function createBinop(name, binop) {
  return createToken(name, {
    beforeExpr,
    binop
  });
}
var tokenTypeCounter = -1, tokenTypes = [], tokenLabels = [], tokenBinops = [], tokenBeforeExprs = [], tokenStartsExprs = [], tokenPrefixes = [];
function createToken(name, options = {}) {
  return ++tokenTypeCounter, tokenLabels.push(name), tokenBinops.push(options.binop ?? -1), tokenBeforeExprs.push(options.beforeExpr ?? !1), tokenStartsExprs.push(options.startsExpr ?? !1), tokenPrefixes.push(options.prefix ?? !1), tokenTypes.push(new ExportedTokenType(name, options)), tokenTypeCounter;
}
function createKeywordLike(name, options = {}) {
  return ++tokenTypeCounter, keywords$1.set(name, tokenTypeCounter), tokenLabels.push(name), tokenBinops.push(options.binop ?? -1), tokenBeforeExprs.push(options.beforeExpr ?? !1), tokenStartsExprs.push(options.startsExpr ?? !1), tokenPrefixes.push(options.prefix ?? !1), tokenTypes.push(new ExportedTokenType("name", options)), tokenTypeCounter;
}
var tt = {
  bracketL: createToken("[", {
    beforeExpr,
    startsExpr
  }),
  bracketR: createToken("]"),
  braceL: createToken("{", {
    beforeExpr,
    startsExpr
  }),
  braceBarL: createToken("{|", {
    beforeExpr,
    startsExpr
  }),
  braceR: createToken("}"),
  braceBarR: createToken("|}"),
  parenL: createToken("(", {
    beforeExpr,
    startsExpr
  }),
  parenR: createToken(")"),
  comma: createToken(",", {
    beforeExpr
  }),
  semi: createToken(";", {
    beforeExpr
  }),
  colon: createToken(":", {
    beforeExpr
  }),
  doubleColon: createToken("::", {
    beforeExpr
  }),
  dot: createToken("."),
  question: createToken("?", {
    beforeExpr
  }),
  questionDot: createToken("?."),
  arrow: createToken("=>", {
    beforeExpr
  }),
  template: createToken("template"),
  ellipsis: createToken("...", {
    beforeExpr
  }),
  backQuote: createToken("`", {
    startsExpr
  }),
  dollarBraceL: createToken("${", {
    beforeExpr,
    startsExpr
  }),
  templateTail: createToken("...`", {
    startsExpr
  }),
  templateNonTail: createToken("...${", {
    beforeExpr,
    startsExpr
  }),
  at: createToken("@"),
  hash: createToken("#", {
    startsExpr
  }),
  interpreterDirective: createToken("#!..."),
  eq: createToken("=", {
    beforeExpr,
    isAssign
  }),
  assign: createToken("_=", {
    beforeExpr,
    isAssign
  }),
  slashAssign: createToken("_=", {
    beforeExpr,
    isAssign
  }),
  xorAssign: createToken("_=", {
    beforeExpr,
    isAssign
  }),
  moduloAssign: createToken("_=", {
    beforeExpr,
    isAssign
  }),
  incDec: createToken("++/--", {
    prefix,
    postfix,
    startsExpr
  }),
  bang: createToken("!", {
    beforeExpr,
    prefix,
    startsExpr
  }),
  tilde: createToken("~", {
    beforeExpr,
    prefix,
    startsExpr
  }),
  doubleCaret: createToken("^^", {
    startsExpr
  }),
  doubleAt: createToken("@@", {
    startsExpr
  }),
  pipeline: createBinop("|>", 0),
  nullishCoalescing: createBinop("??", 1),
  logicalOR: createBinop("||", 1),
  logicalAND: createBinop("&&", 2),
  bitwiseOR: createBinop("|", 3),
  bitwiseXOR: createBinop("^", 4),
  bitwiseAND: createBinop("&", 5),
  equality: createBinop("==/!=/===/!==", 6),
  lt: createBinop("</>/<=/>=", 7),
  gt: createBinop("</>/<=/>=", 7),
  relational: createBinop("</>/<=/>=", 7),
  bitShift: createBinop("<</>>/>>>", 8),
  bitShiftL: createBinop("<</>>/>>>", 8),
  bitShiftR: createBinop("<</>>/>>>", 8),
  plusMin: createToken("+/-", {
    beforeExpr,
    binop: 9,
    prefix,
    startsExpr
  }),
  modulo: createToken("%", {
    binop: 10,
    startsExpr
  }),
  star: createToken("*", {
    binop: 10
  }),
  slash: createBinop("/", 10),
  exponent: createToken("**", {
    beforeExpr,
    binop: 11,
    rightAssociative: !0
  }),
  _in: createKeyword("in", {
    beforeExpr,
    binop: 7
  }),
  _instanceof: createKeyword("instanceof", {
    beforeExpr,
    binop: 7
  }),
  _break: createKeyword("break"),
  _case: createKeyword("case", {
    beforeExpr
  }),
  _catch: createKeyword("catch"),
  _continue: createKeyword("continue"),
  _debugger: createKeyword("debugger"),
  _default: createKeyword("default", {
    beforeExpr
  }),
  _else: createKeyword("else", {
    beforeExpr
  }),
  _finally: createKeyword("finally"),
  _function: createKeyword("function", {
    startsExpr
  }),
  _if: createKeyword("if"),
  _return: createKeyword("return", {
    beforeExpr
  }),
  _switch: createKeyword("switch"),
  _throw: createKeyword("throw", {
    beforeExpr,
    prefix,
    startsExpr
  }),
  _try: createKeyword("try"),
  _var: createKeyword("var"),
  _const: createKeyword("const"),
  _with: createKeyword("with"),
  _new: createKeyword("new", {
    beforeExpr,
    startsExpr
  }),
  _this: createKeyword("this", {
    startsExpr
  }),
  _super: createKeyword("super", {
    startsExpr
  }),
  _class: createKeyword("class", {
    startsExpr
  }),
  _extends: createKeyword("extends", {
    beforeExpr
  }),
  _export: createKeyword("export"),
  _import: createKeyword("import", {
    startsExpr
  }),
  _null: createKeyword("null", {
    startsExpr
  }),
  _true: createKeyword("true", {
    startsExpr
  }),
  _false: createKeyword("false", {
    startsExpr
  }),
  _typeof: createKeyword("typeof", {
    beforeExpr,
    prefix,
    startsExpr
  }),
  _void: createKeyword("void", {
    beforeExpr,
    prefix,
    startsExpr
  }),
  _delete: createKeyword("delete", {
    beforeExpr,
    prefix,
    startsExpr
  }),
  _do: createKeyword("do", {
    isLoop,
    beforeExpr
  }),
  _for: createKeyword("for", {
    isLoop
  }),
  _while: createKeyword("while", {
    isLoop
  }),
  _arguments: createKeywordLike("arguments", {
    startsExpr
  }),
  _as: createKeywordLike("as", {
    startsExpr
  }),
  _assert: createKeywordLike("assert", {
    startsExpr
  }),
  _async: createKeywordLike("async", {
    startsExpr
  }),
  _await: createKeywordLike("await", {
    startsExpr
  }),
  _defer: createKeywordLike("defer", {
    startsExpr
  }),
  _from: createKeywordLike("from", {
    startsExpr
  }),
  _get: createKeywordLike("get", {
    startsExpr
  }),
  _let: createKeywordLike("let", {
    startsExpr
  }),
  _meta: createKeywordLike("meta", {
    startsExpr
  }),
  _of: createKeywordLike("of", {
    startsExpr
  }),
  _sent: createKeywordLike("sent", {
    startsExpr
  }),
  _set: createKeywordLike("set", {
    startsExpr
  }),
  _source: createKeywordLike("source", {
    startsExpr
  }),
  _static: createKeywordLike("static", {
    startsExpr
  }),
  _struct: createKeywordLike("struct", {
    startsExpr
  }),
  _sync: createKeywordLike("sync", {
    startsExpr
  }),
  _using: createKeywordLike("using", {
    startsExpr
  }),
  _yield: createKeywordLike("yield", {
    startsExpr
  }),
  _asserts: createKeywordLike("asserts", {
    startsExpr
  }),
  _checks: createKeywordLike("checks", {
    startsExpr
  }),
  _exports: createKeywordLike("exports", {
    startsExpr
  }),
  _global: createKeywordLike("global", {
    startsExpr
  }),
  _implements: createKeywordLike("implements", {
    startsExpr
  }),
  _intrinsic: createKeywordLike("intrinsic", {
    startsExpr
  }),
  _infer: createKeywordLike("infer", {
    startsExpr
  }),
  _is: createKeywordLike("is", {
    startsExpr
  }),
  _mixins: createKeywordLike("mixins", {
    startsExpr
  }),
  _proto: createKeywordLike("proto", {
    startsExpr
  }),
  _require: createKeywordLike("require", {
    startsExpr
  }),
  _satisfies: createKeywordLike("satisfies", {
    startsExpr
  }),
  _keyof: createKeywordLike("keyof", {
    startsExpr
  }),
  _readonly: createKeywordLike("readonly", {
    startsExpr
  }),
  _unique: createKeywordLike("unique", {
    startsExpr
  }),
  _abstract: createKeywordLike("abstract", {
    startsExpr
  }),
  _declare: createKeywordLike("declare", {
    startsExpr
  }),
  _enum: createKeywordLike("enum", {
    startsExpr
  }),
  _module: createKeywordLike("module", {
    startsExpr
  }),
  _namespace: createKeywordLike("namespace", {
    startsExpr
  }),
  _interface: createKeywordLike("interface", {
    startsExpr
  }),
  _type: createKeywordLike("type", {
    startsExpr
  }),
  _opaque: createKeywordLike("opaque", {
    startsExpr
  }),
  name: createToken("name", {
    startsExpr
  }),
  placeholder: createToken("%%", {
    startsExpr
  }),
  string: createToken("string", {
    startsExpr
  }),
  num: createToken("num", {
    startsExpr
  }),
  bigint: createToken("bigint", {
    startsExpr
  }),
  regexp: createToken("regexp", {
    startsExpr
  }),
  privateName: createToken("#name", {
    startsExpr
  }),
  eof: createToken("eof"),
  jsxName: createToken("jsxName"),
  jsxText: createToken("jsxText", {
    beforeExpr
  }),
  jsxTagStart: createToken("jsxTagStart", {
    startsExpr
  }),
  jsxTagEnd: createToken("jsxTagEnd")
};
function tokenIsIdentifier(token) {
  return token >= 89 && token <= 132;
}
function tokenKeywordOrIdentifierIsKeyword(token) {
  return token <= 88;
}
function tokenIsKeywordOrIdentifier(token) {
  return token >= 54 && token <= 132;
}
function tokenIsLiteralPropertyName(token) {
  return token >= 54 && token <= 135;
}
function tokenComesBeforeExpression(token) {
  return tokenBeforeExprs[token];
}
function tokenCanStartExpression(token) {
  return tokenStartsExprs[token];
}
function tokenIsAssignment(token) {
  return token >= 25 && token <= 29;
}
function tokenIsFlowInterfaceOrTypeOrOpaque(token) {
  return token >= 128 && token <= 130;
}
function tokenIsLoop(token) {
  return token >= 86 && token <= 88;
}
function tokenIsKeyword(token) {
  return token >= 54 && token <= 88;
}
function tokenIsOperator(token) {
  return token >= 35 && token <= 55;
}
function tokenIsPostfix(token) {
  return token === 30;
}
function tokenIsPrefix(token) {
  return tokenPrefixes[token];
}
function tokenIsTSTypeOperator(token) {
  return token >= 120 && token <= 122;
}
function tokenIsTSDeclarationStart(token) {
  return token >= 123 && token <= 129;
}
function tokenLabelName(token) {
  return tokenLabels[token];
}
function tokenOperatorPrecedence(token) {
  return tokenBinops[token];
}
function tokenIsRightAssociative(token) {
  return token === 53;
}
function tokenIsTemplate(token) {
  return token >= 20 && token <= 21;
}
function getExportedToken(token) {
  return tokenTypes[token];
}
var TokContext = class {
  constructor(token, preserveSpace) {
    this.token = token, this.preserveSpace = !!preserveSpace;
  }
  token;
  preserveSpace;
}, types = {
  brace: new TokContext("{"),
  j_oTag: new TokContext("<tag"),
  j_cTag: new TokContext("</tag"),
  j_expr: new TokContext("<tag>...</tag>", !0)
}, bmpIdentifierStart = /[\p{ID_Start}\u0558\u058b\u058c\u088f\u0c5c\u0cdc\u208f\u209d-\u209f\ua7ce\ua7cf\ua7d2\ua7d4\ua7dd\ua7e2\ua7f1\uab6c\uab6d]/u, bmpIdentifier = /[\p{ID_Continue}\u0558\u058b\u058c\u088f\u0c5c\u0cdc\u208f\u209d-\u209f\ua7ce\ua7cf\ua7d2\ua7d4\ua7dd\ua7e2\ua7f1\uab6c\uab6d\u05c8\u05c9\u0b53\u0b54\u1acf-\u1af0]/u, supplementaryIdentifierStartCodes = [1979, 4, 385, 25, 1388, 2, 18, 21, 3100, 0, 678, 43, 22, 0, 1662, 0, 6, 10, 209, 310, 18458, 24, 3, 24, 287, 4, 6146, 7, 1239, 4, 47, 23, 96, 114, 14, 913, 15, 50, 8017, 5, 64, 0, 9534, 0, 2169, 5, 7, 86, 15, 6, 55, 50, 1729, 30, 2, 2, 2, 1, 2, 6, 3, 4, 10, 1, 53307, 5, 223, 0, 5764, 11, 21763, 4297, 39815, 11327], supplementaryIdentifierCodes = [3787, 4, 33, 11, 3173, 7, 633, 9, 7, 0, 45879, 1, 296, 2, 9, 1, 3, 0, 33, 1, 5218, 0, 3, 0, 8, 1, 6, 0];
function isInSupplementarySet(code2, set) {
  let pos = 65536;
  for (let i = 0, length = set.length; i < length; i += 2) {
    if (pos += set[i], pos > code2) return !1;
    if (pos += set[i + 1], pos >= code2) return !0;
  }
  return !1;
}
function isIdentifierStart(code2) {
  return code2 < 65 ? code2 === 36 : code2 <= 90 ? !0 : code2 < 97 ? code2 === 95 : code2 <= 122 ? !0 : code2 <= 65535 ? code2 >= 170 && bmpIdentifierStart.test(String.fromCharCode(code2)) : !isNaN(code2) && code2 <= 1114111 && (bmpIdentifierStart.test(String.fromCodePoint(code2)) || isInSupplementarySet(code2, supplementaryIdentifierStartCodes));
}
function isIdentifierChar(code2) {
  return code2 < 48 ? code2 === 36 : code2 < 58 ? !0 : code2 < 65 ? !1 : code2 <= 90 ? !0 : code2 < 97 ? code2 === 95 : code2 <= 122 ? !0 : code2 <= 65535 ? code2 >= 170 && bmpIdentifier.test(String.fromCharCode(code2)) : !isNaN(code2) && code2 <= 1114111 && (bmpIdentifier.test(String.fromCodePoint(code2)) || isInSupplementarySet(code2, supplementaryIdentifierStartCodes) || isInSupplementarySet(code2, supplementaryIdentifierCodes));
}
var reservedWords = {
  keyword: ["break", "case", "catch", "continue", "debugger", "default", "do", "else", "finally", "for", "function", "if", "return", "switch", "throw", "try", "var", "const", "while", "with", "new", "this", "super", "class", "extends", "export", "import", "null", "true", "false", "in", "instanceof", "typeof", "void", "delete"],
  strict: ["implements", "interface", "let", "package", "private", "protected", "public", "static", "yield"],
  strictBind: ["eval", "arguments"]
}, keywords = new Set(reservedWords.keyword), reservedWordsStrictSet = new Set(reservedWords.strict), reservedWordsStrictBindSet = new Set(reservedWords.strictBind);
function isReservedWord(word, inModule) {
  return inModule && word === "await" || word === "enum";
}
function isStrictReservedWord(word, inModule) {
  return isReservedWord(word, inModule) || reservedWordsStrictSet.has(word);
}
function isStrictBindOnlyReservedWord(word) {
  return reservedWordsStrictBindSet.has(word);
}
function isStrictBindReservedWord(word, inModule) {
  return isStrictReservedWord(word, inModule) || isStrictBindOnlyReservedWord(word);
}
function isKeyword(word) {
  return keywords.has(word);
}
function isIteratorStart(current, next, next2) {
  return current === 64 && next === 64 && isIdentifierStart(next2);
}
var reservedWordLikeSet = /* @__PURE__ */ new Set(["break", "case", "catch", "continue", "debugger", "default", "do", "else", "finally", "for", "function", "if", "return", "switch", "throw", "try", "var", "const", "while", "with", "new", "this", "super", "class", "extends", "export", "import", "null", "true", "false", "in", "instanceof", "typeof", "void", "delete", "implements", "interface", "let", "package", "private", "protected", "public", "static", "yield", "eval", "arguments", "enum", "await"]);
function canBeReservedWord(word) {
  return reservedWordLikeSet.has(word);
}
var Scope = class {
  flags = 0;
  names = /* @__PURE__ */ new Map();
  firstLexicalName = "";
  constructor(flags) {
    this.flags = flags;
  }
}, ScopeHandler = class {
  parser;
  scopeStack = [];
  inModule;
  undefinedExports = /* @__PURE__ */ new Map();
  constructor(parser, inModule) {
    this.parser = parser, this.inModule = inModule;
  }
  get inTopLevel() {
    return (this.currentScope().flags & 1) > 0;
  }
  get inFunction() {
    return (this.currentVarScopeFlags() & 2) > 0;
  }
  get allowSuper() {
    return (this.currentThisScopeFlags() & 16) > 0;
  }
  get allowDirectSuper() {
    return (this.currentThisScopeFlags() & 32) > 0;
  }
  get allowNewTarget() {
    return (this.currentThisScopeFlags() & 512) > 0;
  }
  get inClass() {
    return (this.currentThisScopeFlags() & 64) > 0;
  }
  get inClassAndNotInNonArrowFunction() {
    let flags = this.currentThisScopeFlags();
    return (flags & 64) > 0 && (flags & 2) === 0;
  }
  get inStaticBlock() {
    for (let i = this.scopeStack.length - 1; ; i--) {
      let {
        flags
      } = this.scopeStack[i];
      if (flags & 128)
        return !0;
      if (flags & 3779)
        return !1;
    }
  }
  get inNonArrowFunction() {
    return (this.currentThisScopeFlags() & 2) > 0;
  }
  get inBareCaseStatement() {
    return (this.currentScope().flags & 256) > 0;
  }
  get treatFunctionsAsVar() {
    return this.treatFunctionsAsVarInScope(this.currentScope());
  }
  createScope(flags) {
    return new Scope(flags);
  }
  enter(flags) {
    this.scopeStack.push(this.createScope(flags));
  }
  exit() {
    return this.scopeStack.pop().flags;
  }
  treatFunctionsAsVarInScope(scope) {
    return !!(scope.flags & 130 || !this.parser.inModule && scope.flags & 1);
  }
  declareName(name, bindingType, loc) {
    let scope = this.currentScope();
    if (bindingType & 8 || bindingType & 16) {
      this.checkRedeclarationInScope(scope, name, bindingType, loc);
      let type = scope.names.get(name) || 0;
      bindingType & 16 ? type = type | 4 : (scope.firstLexicalName || (scope.firstLexicalName = name), type = type | 2), scope.names.set(name, type), bindingType & 8 && this.maybeExportDefined(scope, name);
    } else if (bindingType & 4)
      for (let i = this.scopeStack.length - 1; i >= 0 && (scope = this.scopeStack[i], this.checkRedeclarationInScope(scope, name, bindingType, loc), scope.names.set(name, (scope.names.get(name) || 0) | 1), this.maybeExportDefined(scope, name), !(scope.flags & 3715)); --i)
        ;
    this.parser.inModule && scope.flags & 1 && this.undefinedExports.delete(name);
  }
  maybeExportDefined(scope, name) {
    this.parser.inModule && scope.flags & 1 && this.undefinedExports.delete(name);
  }
  checkRedeclarationInScope(scope, name, bindingType, loc) {
    this.isRedeclaredInScope(scope, name, bindingType) && this.parser.raise(Errors.VarRedeclaration, loc, {
      identifierName: name
    });
  }
  isRedeclaredInScope(scope, name, bindingType) {
    if (!(bindingType & 1)) return !1;
    if (bindingType & 8)
      return scope.names.has(name);
    let type = scope.names.get(name) || 0;
    return bindingType & 16 ? (type & 2) > 0 || !this.treatFunctionsAsVarInScope(scope) && (type & 1) > 0 : (type & 2) > 0 && !(scope.flags & 8 && scope.firstLexicalName === name) || !this.treatFunctionsAsVarInScope(scope) && (type & 4) > 0;
  }
  checkLocalExport(id) {
    let {
      name
    } = id;
    this.scopeStack[0].names.has(name) || this.undefinedExports.set(name, id.start);
  }
  currentScope() {
    return this.scopeStack[this.scopeStack.length - 1];
  }
  currentVarScopeFlags() {
    for (let i = this.scopeStack.length - 1; ; i--) {
      let {
        flags
      } = this.scopeStack[i];
      if (flags & 3715)
        return flags;
    }
  }
  currentThisScopeFlags() {
    for (let i = this.scopeStack.length - 1; ; i--) {
      let {
        flags
      } = this.scopeStack[i];
      if (flags & 3779 && !(flags & 4))
        return flags;
    }
  }
}, FlowScope = class extends Scope {
  declareFunctions = /* @__PURE__ */ new Set();
}, FlowScopeHandler = class extends ScopeHandler {
  createScope(flags) {
    return new FlowScope(flags);
  }
  declareName(name, bindingType, loc) {
    let scope = this.currentScope();
    if (bindingType & 2048) {
      this.checkRedeclarationInScope(scope, name, bindingType, loc), this.maybeExportDefined(scope, name), scope.declareFunctions.add(name);
      return;
    }
    super.declareName(name, bindingType, loc);
  }
  isRedeclaredInScope(scope, name, bindingType) {
    if (super.isRedeclaredInScope(scope, name, bindingType)) return !0;
    if (bindingType & 2048 && !scope.declareFunctions.has(name)) {
      let type = scope.names.get(name);
      return (type & 4) > 0 || (type & 2) > 0;
    }
    return !1;
  }
  checkLocalExport(id) {
    this.scopeStack[0].declareFunctions.has(id.name) || super.checkLocalExport(id);
  }
}, BaseParser = class {
  sawUnambiguousESM = !1;
  ambiguousScriptDifferentAst = !1;
  classHeritageStart = -1;
  noArrowAt = /* @__PURE__ */ new Set();
  sourceToOffsetPos(sourcePos) {
    return sourcePos + this.startIndex;
  }
  offsetToSourcePos(offsetPos) {
    return offsetPos - this.startIndex;
  }
  hasPlugin(pluginConfig) {
    if (typeof pluginConfig == "string")
      return this.plugins.has(pluginConfig);
    {
      let [pluginName, pluginOptions] = pluginConfig;
      if (!this.hasPlugin(pluginName))
        return !1;
      let actualOptions = this.plugins.get(pluginName);
      for (let key of Object.keys(pluginOptions))
        if (actualOptions?.[key] !== pluginOptions[key])
          return !1;
      return !0;
    }
  }
  getPluginOption(plugin, name) {
    return this.plugins.get(plugin)?.[name];
  }
};
function setTrailingComments(node, comments) {
  node.trailingComments === void 0 ? node.trailingComments = comments : node.trailingComments.unshift(...comments);
}
function setLeadingComments(node, comments) {
  node.leadingComments === void 0 ? node.leadingComments = comments : node.leadingComments.unshift(...comments);
}
function setInnerComments(node, comments) {
  node.innerComments === void 0 ? node.innerComments = comments : node.innerComments.unshift(...comments);
}
function adjustInnerComments(node, elements, commentWS) {
  let lastElement = null, i = elements.length;
  for (; lastElement === null && i > 0; )
    lastElement = elements[--i];
  lastElement === null || lastElement.start > commentWS.start ? setInnerComments(node, commentWS.comments) : setTrailingComments(lastElement, commentWS.comments);
}
var CommentsParser = class extends BaseParser {
  addComment(comment) {
    this.filename && (comment.loc.filename = this.filename);
    let {
      commentsLen
    } = this.state;
    this.comments.length !== commentsLen && (this.comments.length = commentsLen), this.comments.push(comment), this.state.commentsLen++;
  }
  processComment(node) {
    let {
      commentStack
    } = this.state, commentStackLength = commentStack.length;
    if (commentStackLength === 0) return;
    let i = commentStackLength - 1, lastCommentWS = commentStack[i];
    lastCommentWS.start === node.end && (lastCommentWS.leadingNode = node, i--);
    let nodeStart = node.start;
    for (; i >= 0; i--) {
      let commentWS = commentStack[i], commentEnd = commentWS.end;
      if (commentEnd > nodeStart)
        commentWS.containingNode = node, this.finalizeComment(commentWS), commentStack.splice(i, 1);
      else {
        commentEnd === nodeStart && (commentWS.trailingNode = node);
        break;
      }
    }
  }
  finalizeComment(commentWS) {
    let {
      comments
    } = commentWS;
    if (commentWS.leadingNode !== null || commentWS.trailingNode !== null)
      commentWS.leadingNode !== null && setTrailingComments(commentWS.leadingNode, comments), commentWS.trailingNode !== null && setLeadingComments(commentWS.trailingNode, comments);
    else {
      let node = commentWS.containingNode, commentStart = commentWS.start;
      if (this.input.charCodeAt(this.offsetToSourcePos(commentStart) - 1) === 44)
        switch (node.type) {
          case "ObjectExpression":
          case "ObjectPattern":
            adjustInnerComments(node, node.properties, commentWS);
            break;
          case "CallExpression":
          case "NewExpression":
          case "OptionalCallExpression":
            adjustInnerComments(node, node.arguments, commentWS);
            break;
          case "ImportExpression":
            adjustInnerComments(node, [node.source, node.options ?? null], commentWS);
            break;
          case "FunctionDeclaration":
          case "FunctionExpression":
          case "ArrowFunctionExpression":
          case "ObjectMethod":
          case "ClassMethod":
          case "ClassPrivateMethod":
          case "TSTypeParameterDeclaration":
            adjustInnerComments(node, node.params, commentWS);
            break;
          case "ArrayExpression":
          case "ArrayPattern":
            adjustInnerComments(node, node.elements, commentWS);
            break;
          case "ExportNamedDeclaration":
          case "ImportDeclaration":
            adjustInnerComments(node, node.specifiers, commentWS);
            break;
          case "ImportNamespaceSpecifier":
          case "ExportNamespaceSpecifier":
            adjustInnerComments(node, node.exportsFilter ?? [], commentWS);
            break;
          case "TSEnumBody":
            adjustInnerComments(node, node.members, commentWS);
            break;
          case "TSInterfaceBody":
            adjustInnerComments(node, node.body, commentWS);
            break;
          default:
            setInnerComments(node, comments);
        }
      else
        setInnerComments(node, comments);
    }
  }
  finalizeRemainingComments() {
    let {
      commentStack
    } = this.state;
    for (let i = commentStack.length - 1; i >= 0; i--)
      this.finalizeComment(commentStack[i]);
    this.state.commentStack = [];
  }
  resetPreviousNodeTrailingComments(node) {
    let {
      commentStack
    } = this.state, {
      length
    } = commentStack;
    if (length === 0) return;
    let commentWS = commentStack[length - 1];
    commentWS.leadingNode === node && (commentWS.leadingNode = null);
  }
  replaceNodeInPendingComments(oldNode, newNode) {
    for (let commentWS of this.state.commentStack)
      commentWS.leadingNode === oldNode && (commentWS.leadingNode = newNode), commentWS.trailingNode === oldNode && (commentWS.trailingNode = newNode);
  }
  takeSurroundingComments(node, start, end) {
    let {
      commentStack
    } = this.state, commentStackLength = commentStack.length;
    if (commentStackLength === 0) return;
    let i = commentStackLength - 1;
    for (; i >= 0; i--) {
      let commentWS = commentStack[i], commentEnd = commentWS.end;
      if (commentWS.start === end)
        commentWS.leadingNode = node;
      else if (commentEnd === start)
        commentWS.trailingNode = node;
      else if (commentEnd < start)
        break;
    }
  }
}, lineBreakG = /\r\n|[\r\n\u2028\u2029]/g;
function isNewLine(code2) {
  switch (code2) {
    case 10:
    case 13:
    case 8232:
    case 8233:
      return !0;
    default:
      return !1;
  }
}
function hasNewLine(input, start, end) {
  for (let i = start; i < end; i++)
    if (isNewLine(input.charCodeAt(i)))
      return !0;
  return !1;
}
var skipWhiteSpace = /(?:\s|\/\/.*|\/\*[^]*?\*\/)*/g, skipWhiteSpaceAnnexB = /(?:[^\S\n\r\u2028\u2029]|\/\*.*?\*\/)*(?:(?!-->)(?:\s|\/\/.*|\/\*[^]*?\*\/|<!--.*|-->.*)*)?/g, skipWhiteSpaceInLine = /(?:[^\S\n\r\u2028\u2029]|\/\/.*|\/\*.*?\*\/)*/g;
function isWhitespace(code2) {
  switch (code2) {
    case 9:
    case 11:
    case 12:
    case 32:
    case 160:
    case 5760:
    case 8192:
    case 8193:
    case 8194:
    case 8195:
    case 8196:
    case 8197:
    case 8198:
    case 8199:
    case 8200:
    case 8201:
    case 8202:
    case 8239:
    case 8287:
    case 12288:
    case 65279:
      return !0;
    default:
      return !1;
  }
}
var State = class _State {
  flags = 1024;
  get strict() {
    return (this.flags & 1) > 0;
  }
  set strict(v) {
    v ? this.flags |= 1 : this.flags &= -2;
  }
  startIndex;
  curLine;
  lineStart;
  startLoc;
  endLoc;
  init({
    strictMode,
    sourceType,
    startIndex,
    startLine,
    startColumn
  }) {
    this.strict = strictMode === !1 ? !1 : strictMode === !0 ? !0 : sourceType === "module", this.startIndex = startIndex, this.curLine = startLine, this.lineStart = -startColumn, this.startLoc = this.endLoc = new Position(startLine, startColumn, startIndex);
  }
  errors = [];
  noArrowParamsConversionAt = [];
  tsArrowReturnTypeRestrictionAt = -1;
  regExpAllowedAt = -1;
  get canStartArrow() {
    return (this.flags & 2) > 0;
  }
  set canStartArrow(v) {
    v ? this.flags |= 2 : this.flags &= -3;
  }
  get inType() {
    return (this.flags & 4) > 0;
  }
  set inType(v) {
    v ? this.flags |= 4 : this.flags &= -5;
  }
  get noAnonFunctionType() {
    return (this.flags & 8) > 0;
  }
  set noAnonFunctionType(v) {
    v ? this.flags |= 8 : this.flags &= -9;
  }
  get hasFlowComment() {
    return (this.flags & 16) > 0;
  }
  set hasFlowComment(v) {
    v ? this.flags |= 16 : this.flags &= -17;
  }
  get isAmbientContext() {
    return (this.flags & 32) > 0;
  }
  set isAmbientContext(v) {
    v ? this.flags |= 32 : this.flags &= -33;
  }
  get inAbstractClass() {
    return (this.flags & 64) > 0;
  }
  set inAbstractClass(v) {
    v ? this.flags |= 64 : this.flags &= -65;
  }
  get inDisallowConditionalTypesContext() {
    return (this.flags & 128) > 0;
  }
  set inDisallowConditionalTypesContext(v) {
    v ? this.flags |= 128 : this.flags &= -129;
  }
  get inHackPipelineBody() {
    return (this.flags & 256) > 0;
  }
  set inHackPipelineBody(v) {
    v ? this.flags |= 256 : this.flags &= -257;
  }
  get seenTopicReference() {
    return (this.flags & 512) > 0;
  }
  set seenTopicReference(v) {
    v ? this.flags |= 512 : this.flags &= -513;
  }
  labels = [];
  commentsLen = 0;
  commentStack = [];
  pos = 0;
  type = 138;
  value = null;
  start = 0;
  end = 0;
  lastTokEndLoc = null;
  lastTokStartLoc = null;
  context = [types.brace];
  get canStartJSXElement() {
    return (this.flags & 1024) > 0;
  }
  set canStartJSXElement(v) {
    v ? this.flags |= 1024 : this.flags &= -1025;
  }
  get containsEsc() {
    return (this.flags & 2048) > 0;
  }
  set containsEsc(v) {
    v ? this.flags |= 2048 : this.flags &= -2049;
  }
  firstInvalidTemplateEscapePos = null;
  get hasTopLevelAwait() {
    return (this.flags & 4096) > 0;
  }
  set hasTopLevelAwait(v) {
    v ? this.flags |= 4096 : this.flags &= -4097;
  }
  get tsArrowReturnTypeAllowed() {
    return (this.flags & 8192) > 0;
  }
  set tsArrowReturnTypeAllowed(v) {
    v ? this.flags |= 8192 : this.flags &= -8193;
  }
  get tsGenericArrowParams() {
    return (this.flags & 16384) > 0;
  }
  set tsGenericArrowParams(v) {
    v ? this.flags |= 16384 : this.flags &= -16385;
  }
  strictErrors = /* @__PURE__ */ new Map();
  tokensLength = 0;
  curPosition() {
    return new Position(this.curLine, this.pos - this.lineStart, this.pos + this.startIndex);
  }
  clone() {
    let state = new _State();
    return state.flags = this.flags, state.startIndex = this.startIndex, state.curLine = this.curLine, state.lineStart = this.lineStart, state.startLoc = this.startLoc, state.endLoc = this.endLoc, state.errors = this.errors.slice(), state.noArrowParamsConversionAt = this.noArrowParamsConversionAt.slice(), state.tsArrowReturnTypeRestrictionAt = this.tsArrowReturnTypeRestrictionAt, state.regExpAllowedAt = this.regExpAllowedAt, state.labels = this.labels.slice(), state.commentsLen = this.commentsLen, state.commentStack = this.commentStack.slice(), state.pos = this.pos, state.type = this.type, state.value = this.value, state.start = this.start, state.end = this.end, state.lastTokEndLoc = this.lastTokEndLoc, state.lastTokStartLoc = this.lastTokStartLoc, state.context = this.context.slice(), state.firstInvalidTemplateEscapePos = this.firstInvalidTemplateEscapePos, state.strictErrors = this.strictErrors, state.tokensLength = this.tokensLength, state;
  }
}, _isDigit = function(code2) {
  return code2 >= 48 && code2 <= 57;
}, forbiddenNumericSeparatorSiblings = {
  decBinOct: /* @__PURE__ */ new Set([46, 66, 69, 79, 95, 98, 101, 111, 43, 45]),
  hex: /* @__PURE__ */ new Set([46, 88, 95, 120])
}, isAllowedNumericSeparatorSibling = {
  bin: (ch) => ch === 48 || ch === 49,
  oct: (ch) => ch >= 48 && ch <= 55,
  dec: (ch) => ch >= 48 && ch <= 57,
  hex: (ch) => ch >= 48 && ch <= 57 || ch >= 65 && ch <= 70 || ch >= 97 && ch <= 102
};
function readStringContents(type, input, pos, lineStart, curLine, errors) {
  let initialPos = pos, initialLineStart = lineStart, initialCurLine = curLine, out = "", firstInvalidLoc = null, chunkStart = pos, {
    length
  } = input;
  for (; ; ) {
    if (pos >= length) {
      errors.unterminated(initialPos, initialLineStart, initialCurLine), out += input.slice(chunkStart, pos);
      break;
    }
    let ch = input.charCodeAt(pos);
    if (isStringEnd(type, ch, input, pos)) {
      out += input.slice(chunkStart, pos);
      break;
    }
    if (ch === 92) {
      out += input.slice(chunkStart, pos);
      let res = readEscapedChar(input, pos, lineStart, curLine, type === "template", errors);
      res.ch === null && !firstInvalidLoc ? firstInvalidLoc = {
        pos,
        lineStart,
        curLine
      } : out += res.ch, {
        pos,
        lineStart,
        curLine
      } = res, chunkStart = pos;
    } else ch === 8232 || ch === 8233 ? (++pos, ++curLine, lineStart = pos) : ch === 10 || ch === 13 ? type === "template" ? (out += input.slice(chunkStart, pos) + `
`, ++pos, ch === 13 && input.charCodeAt(pos) === 10 && ++pos, ++curLine, chunkStart = lineStart = pos) : errors.unterminated(initialPos, initialLineStart, initialCurLine) : ++pos;
  }
  return {
    pos,
    str: out,
    firstInvalidLoc,
    lineStart,
    curLine
  };
}
function isStringEnd(type, ch, input, pos) {
  return type === "template" ? ch === 96 || ch === 36 && input.charCodeAt(pos + 1) === 123 : ch === (type === "double" ? 34 : 39);
}
function readEscapedChar(input, pos, lineStart, curLine, inTemplate, errors) {
  let throwOnInvalid = !inTemplate;
  pos++;
  let res = (ch2) => ({
    pos,
    ch: ch2,
    lineStart,
    curLine
  }), ch = input.charCodeAt(pos++);
  switch (ch) {
    case 110:
      return res(`
`);
    case 114:
      return res("\r");
    case 120: {
      let code2;
      return {
        code: code2,
        pos
      } = readHexChar(input, pos, lineStart, curLine, 2, !1, throwOnInvalid, errors), res(code2 === null ? null : String.fromCharCode(code2));
    }
    case 117: {
      let code2;
      return {
        code: code2,
        pos
      } = readCodePoint(input, pos, lineStart, curLine, throwOnInvalid, errors), res(code2 === null ? null : String.fromCodePoint(code2));
    }
    case 116:
      return res("	");
    case 98:
      return res("\b");
    case 118:
      return res("\v");
    case 102:
      return res("\f");
    case 13:
      input.charCodeAt(pos) === 10 && ++pos;
    case 10:
      lineStart = pos, ++curLine;
    case 8232:
    case 8233:
      return res("");
    case 56:
    case 57:
      if (inTemplate)
        return res(null);
      errors.strictNumericEscape(pos - 1, lineStart, curLine);
    default:
      if (ch >= 48 && ch <= 55) {
        let startPos = pos - 1, octalStr = /^[0-7]+/.exec(input.slice(startPos, pos + 2))[0], octal = parseInt(octalStr, 8);
        octal > 255 && (octalStr = octalStr.slice(0, -1), octal = parseInt(octalStr, 8)), pos += octalStr.length - 1;
        let next = input.charCodeAt(pos);
        if (octalStr !== "0" || next === 56 || next === 57) {
          if (inTemplate)
            return res(null);
          errors.strictNumericEscape(startPos, lineStart, curLine);
        }
        return res(String.fromCharCode(octal));
      }
      return res(String.fromCharCode(ch));
  }
}
function readHexChar(input, pos, lineStart, curLine, len, forceLen, throwOnInvalid, errors) {
  let initialPos = pos, n;
  return {
    n,
    pos
  } = readInt(input, pos, lineStart, curLine, 16, len, forceLen, !1, errors, !throwOnInvalid), n === null && (throwOnInvalid ? errors.invalidEscapeSequence(initialPos, lineStart, curLine) : pos = initialPos - 1), {
    code: n,
    pos
  };
}
function readInt(input, pos, lineStart, curLine, radix, len, forceLen, allowNumSeparator, errors, bailOnError) {
  let start = pos, forbiddenSiblings = radix === 16 ? forbiddenNumericSeparatorSiblings.hex : forbiddenNumericSeparatorSiblings.decBinOct, isAllowedSibling = radix === 16 ? isAllowedNumericSeparatorSibling.hex : radix === 10 ? isAllowedNumericSeparatorSibling.dec : radix === 8 ? isAllowedNumericSeparatorSibling.oct : isAllowedNumericSeparatorSibling.bin, invalid = !1, total = 0;
  for (let i = 0, e = len ?? 1 / 0; i < e; ++i) {
    let code2 = input.charCodeAt(pos), val;
    if (code2 === 95 && allowNumSeparator !== "bail") {
      let prev = input.charCodeAt(pos - 1), next = input.charCodeAt(pos + 1);
      if (allowNumSeparator) {
        if (Number.isNaN(next) || !isAllowedSibling(next) || forbiddenSiblings.has(prev)) {
          if (bailOnError) return {
            n: null,
            pos
          };
          errors.unexpectedNumericSeparator(pos, lineStart, curLine);
        }
      } else {
        if (bailOnError) return {
          n: null,
          pos
        };
        errors.numericSeparatorInEscapeSequence(pos, lineStart, curLine);
      }
      ++pos;
      continue;
    }
    if (code2 >= 97 ? val = code2 - 97 + 10 : code2 >= 65 ? val = code2 - 65 + 10 : _isDigit(code2) ? val = code2 - 48 : val = 1 / 0, val >= radix)
      if (val <= 9) {
        if (bailOnError) return {
          n: null,
          pos
        };
        errors.invalidDigit(pos, lineStart, curLine, radix), val = 0;
      } else if (forceLen)
        val = 0, invalid = !0;
      else
        break;
    ++pos, total = total * radix + val;
  }
  return pos === start || len != null && pos - start !== len || invalid ? {
    n: null,
    pos
  } : {
    n: total,
    pos
  };
}
function readCodePoint(input, pos, lineStart, curLine, throwOnInvalid, errors) {
  let ch = input.charCodeAt(pos), code2;
  if (ch === 123) {
    ++pos;
    let rightCurlyBracePos = input.indexOf("}", pos);
    if (rightCurlyBracePos === -1)
      return throwOnInvalid && errors.invalidEscapeSequence(pos, lineStart, curLine), {
        code: null,
        pos
      };
    if ({
      code: code2,
      pos
    } = readHexChar(input, pos, lineStart, curLine, rightCurlyBracePos - pos, !0, throwOnInvalid, errors), ++pos, code2 !== null && code2 > 1114111)
      return throwOnInvalid && errors.invalidCodePoint(pos, lineStart, curLine), {
        code: null,
        pos
      };
  } else
    ({
      code: code2,
      pos
    } = readHexChar(input, pos, lineStart, curLine, 4, !1, throwOnInvalid, errors));
  return {
    code: code2,
    pos
  };
}
function buildPosition(pos, lineStart, curLine) {
  return new Position(curLine, pos - lineStart, pos);
}
var VALID_REGEX_FLAGS = /* @__PURE__ */ new Set([103, 109, 115, 105, 121, 117, 100, 118]), Token = class {
  constructor(state) {
    let startIndex = state.startIndex || 0;
    this.type = state.type, this.value = state.value, this.start = startIndex + state.start, this.end = startIndex + state.end, this.loc = new SourceLocation(state.startLoc, state.endLoc);
  }
}, locDataCache, asciiIdentifierChar = new Uint8Array(128);
for (let i = 0; i < 128; i++)
  asciiIdentifierChar[i] = isIdentifierChar(i) ? 1 : 0;
var keywordBuckets = [], maxKeywordLength = 0;
keywords$1.forEach((type, word) => {
  let index = word.length << 7 | word.charCodeAt(0);
  (keywordBuckets[index] ??= []).push(word, type), word.length > maxKeywordLength && (maxKeywordLength = word.length);
});
function lookupKeyword(word, firstCode) {
  let {
    length
  } = word;
  if (length > maxKeywordLength || firstCode >= 128) return;
  let bucket = keywordBuckets[length << 7 | firstCode];
  if (bucket !== void 0) {
    for (let i = 0; i < bucket.length; i += 2)
      if (bucket[i] === word) return bucket[i + 1];
  }
}
var Tokenizer = class extends CommentsParser {
  isLookahead;
  tokens = [];
  constructor(options, input) {
    super(), this.state = new State(), this.state.init(options), this.input = input, this.length = input.length, this.comments = [], this.isLookahead = !1, (!locDataCache || locDataCache.length < (this.length + 1) * 2) && (locDataCache = new Uint32Array((this.length + 1) * 2)), this.locData = locDataCache;
  }
  setLoc(loc) {
    let dataIndex = this.offsetToSourcePos(loc.index);
    this.locData[dataIndex * 2] = loc.line, this.locData[dataIndex * 2 + 1] = loc.column;
  }
  getLoc(locIndex) {
    let dataIndex = this.offsetToSourcePos(locIndex);
    return new Position(this.locData[dataIndex * 2], this.locData[dataIndex * 2 + 1], locIndex);
  }
  pushToken(token) {
    this.tokens.length = this.state.tokensLength, this.tokens.push(token), ++this.state.tokensLength;
  }
  next() {
    this.checkKeywordEscapes(), this.optionFlags & 512 && this.pushToken(new Token(this.state)), this.state.lastTokEndLoc = this.state.endLoc, this.state.lastTokStartLoc = this.state.startLoc, this.nextToken();
  }
  eat(type) {
    return this.match(type) ? (this.next(), !0) : !1;
  }
  match(type) {
    return this.state.type === type;
  }
  createLookaheadState(state) {
    let next = new State();
    return next.flags = 0, next.inType = state.inType, next.strict = state.strict, next.pos = state.pos, next.type = state.type, next.start = state.start, next.end = state.end, next.context[0] = this.curContext(), next.startLoc = state.startLoc, next.lastTokEndLoc = state.lastTokEndLoc, next.curLine = state.curLine, next.lineStart = state.lineStart, next.startIndex = state.startIndex, next;
  }
  lookahead() {
    let old = this.state;
    this.state = this.createLookaheadState(old), this.isLookahead = !0, this.nextToken(), this.isLookahead = !1;
    let curr = this.state;
    return this.state = old, curr;
  }
  nextTokenStart() {
    return this.nextTokenStartSince(this.state.pos);
  }
  nextTokenStartSince(pos) {
    let skipWhiteSpaceRe = this.inModule || !(this.optionFlags & 16384) ? skipWhiteSpace : skipWhiteSpaceAnnexB;
    return skipWhiteSpaceRe.lastIndex = pos, skipWhiteSpaceRe.test(this.input) ? skipWhiteSpaceRe.lastIndex : pos;
  }
  lookaheadCharCode() {
    return this.lookaheadCharCodeSince(this.state.pos);
  }
  lookaheadCharCodeSince(pos) {
    return this.input.charCodeAt(this.nextTokenStartSince(pos));
  }
  nextTokenInLineStart() {
    return this.nextTokenInLineStartSince(this.state.pos);
  }
  nextTokenInLineStartSince(pos) {
    return skipWhiteSpaceInLine.lastIndex = pos, skipWhiteSpaceInLine.test(this.input) ? skipWhiteSpaceInLine.lastIndex : pos;
  }
  lookaheadInLineCharCode() {
    return this.input.charCodeAt(this.nextTokenInLineStart());
  }
  codePointAtPos(pos) {
    let cp = this.input.charCodeAt(pos);
    if ((cp & 64512) === 55296 && ++pos < this.input.length) {
      let trail = this.input.charCodeAt(pos);
      (trail & 64512) === 56320 && (cp = 65536 + ((cp & 1023) << 10) + (trail & 1023));
    }
    return cp;
  }
  setStrict(strict) {
    this.state.strict = strict, strict && (this.state.strictErrors.forEach(([toParseError, at]) => this.raise(toParseError, at)), this.state.strictErrors.clear());
  }
  curContext() {
    return this.state.context[this.state.context.length - 1];
  }
  nextToken() {
    if (this.skipSpace(), this.state.start = this.state.pos, this.isLookahead || (this.state.startLoc = this.state.curPosition()), this.state.pos >= this.length) {
      this.finishToken(138);
      return;
    }
    this.getTokenFromCode(this.codePointAtPos(this.state.pos));
  }
  skipBlockComment(commentEnd) {
    let startLoc;
    this.isLookahead || (startLoc = this.state.curPosition());
    let start = this.state.pos, end = this.input.indexOf(commentEnd, start + 2);
    if (end === -1)
      throw this.raise(Errors.UnterminatedComment, this.state.curPosition());
    this.state.pos = end + commentEnd.length;
    let value = this.input.slice(start + 2, end);
    for (lineBreakG.lastIndex = 0; lineBreakG.test(value); )
      ++this.state.curLine, this.state.lineStart = start + 2 + lineBreakG.lastIndex;
    if (this.isLookahead) return;
    let comment = {
      type: "CommentBlock",
      value,
      start: this.sourceToOffsetPos(start),
      end: this.sourceToOffsetPos(end + commentEnd.length),
      loc: new SourceLocation(startLoc, this.state.curPosition())
    };
    return this.optionFlags & 512 && this.pushToken(comment), comment;
  }
  skipLineComment(startSkip) {
    let start = this.state.pos, startLoc;
    this.isLookahead || (startLoc = this.state.curPosition());
    let ch = this.input.charCodeAt(this.state.pos += startSkip);
    if (this.state.pos < this.length)
      for (; !isNewLine(ch) && ++this.state.pos < this.length; )
        ch = this.input.charCodeAt(this.state.pos);
    if (this.isLookahead) return;
    let end = this.state.pos, comment = {
      type: "CommentLine",
      value: this.input.slice(start + startSkip, end),
      start: this.sourceToOffsetPos(start),
      end: this.sourceToOffsetPos(end),
      loc: new SourceLocation(startLoc, this.state.curPosition())
    };
    return this.optionFlags & 512 && this.pushToken(comment), comment;
  }
  skipSpace() {
    let spaceStart = this.state.pos, attachComment = (this.optionFlags & 8192) > 0, comments, {
      input,
      length
    } = this, pos = spaceStart;
    loop: for (; pos < length; ) {
      let ch = input.charCodeAt(pos);
      switch (ch) {
        case 32:
        case 160:
        case 9:
          ++pos;
          break;
        case 13:
          input.charCodeAt(pos + 1) === 10 && ++pos;
        case 10:
        case 8232:
        case 8233:
          ++pos, ++this.state.curLine, this.state.lineStart = pos;
          break;
        case 47:
          switch (input.charCodeAt(pos + 1)) {
            case 42: {
              this.state.pos = pos;
              let comment = this.skipBlockComment("*/");
              pos = this.state.pos, comment !== void 0 && (this.addComment(comment), attachComment && (comments ??= []).push(comment));
              break;
            }
            case 47: {
              this.state.pos = pos;
              let comment = this.skipLineComment(2);
              pos = this.state.pos, comment !== void 0 && (this.addComment(comment), attachComment && (comments ??= []).push(comment));
              break;
            }
            default:
              break loop;
          }
          break;
        default:
          if (isWhitespace(ch))
            ++pos;
          else if (ch === 45 && !this.inModule && this.optionFlags & 16384)
            if (input.charCodeAt(pos + 1) === 45 && input.charCodeAt(pos + 2) === 62 && (spaceStart === 0 || this.state.lineStart > spaceStart)) {
              this.state.pos = pos;
              let comment = this.skipLineComment(3);
              pos = this.state.pos, comment !== void 0 && (this.addComment(comment), attachComment && (comments ??= []).push(comment));
            } else
              break loop;
          else if (ch === 60 && !this.inModule && this.optionFlags & 16384)
            if (input.charCodeAt(pos + 1) === 33 && input.charCodeAt(pos + 2) === 45 && input.charCodeAt(pos + 3) === 45) {
              this.state.pos = pos;
              let comment = this.skipLineComment(4);
              pos = this.state.pos, comment !== void 0 && (this.addComment(comment), attachComment && (comments ??= []).push(comment));
            } else
              break loop;
          else
            break loop;
      }
    }
    if (this.state.pos = pos, comments?.length) {
      let end = this.state.pos, commentWhitespace = {
        start: this.sourceToOffsetPos(spaceStart),
        end: this.sourceToOffsetPos(end),
        comments,
        leadingNode: null,
        trailingNode: null,
        containingNode: null
      };
      this.state.commentStack.push(commentWhitespace);
    }
  }
  finishToken(type, val) {
    this.state.end = this.state.pos, this.state.endLoc = this.state.curPosition();
    let prevType = this.state.type;
    this.state.type = type, this.state.value = val, this.isLookahead || this.updateContext(prevType);
  }
  replaceToken(type) {
    this.state.type = type, this.updateContext();
  }
  readToken_numberSign() {
    if (this.state.pos === 0 && this.readToken_interpreter())
      return;
    let nextPos = this.state.pos + 1, next = this.codePointAtPos(nextPos);
    if (next >= 48 && next <= 57)
      throw this.raise(Errors.UnexpectedDigitAfterHash, this.state.curPosition());
    isIdentifierStart(next) ? (++this.state.pos, this.finishToken(137, this.readWord1(next))) : next === 92 ? (++this.state.pos, this.finishToken(137, this.readWord1())) : this.finishOp(23, 1);
  }
  readToken_dot() {
    let next = this.input.charCodeAt(this.state.pos + 1);
    if (next >= 48 && next <= 57) {
      this.readNumber(!0);
      return;
    }
    next === 46 && this.input.charCodeAt(this.state.pos + 2) === 46 ? (this.state.pos += 3, this.finishToken(17)) : (++this.state.pos, this.finishToken(12));
  }
  readToken_slash() {
    this.input.charCodeAt(this.state.pos + 1) === 61 ? this.finishOp(27, 2) : this.finishOp(52, 1);
  }
  readToken_interpreter() {
    if (this.state.pos !== 0 || this.length < 2) return !1;
    let ch = this.input.charCodeAt(this.state.pos + 1);
    if (ch !== 33) return !1;
    let start = this.state.pos;
    for (this.state.pos += 1; !isNewLine(ch) && ++this.state.pos < this.length; )
      ch = this.input.charCodeAt(this.state.pos);
    let value = this.input.slice(start + 2, this.state.pos);
    return this.finishToken(24, value), !0;
  }
  readToken_mult_modulo(code2) {
    let type = code2 === 42 ? 51 : 50, width = 1, next = this.input.charCodeAt(this.state.pos + 1);
    code2 === 42 && next === 42 && (width++, next = this.input.charCodeAt(this.state.pos + 2), type = 53), next === 61 && !this.state.inType && (width++, type = code2 === 37 ? 29 : 26), this.finishOp(type, width);
  }
  readToken_pipe_amp(code2) {
    let next = this.input.charCodeAt(this.state.pos + 1);
    if (next === code2) {
      this.input.charCodeAt(this.state.pos + 2) === 61 ? this.finishOp(26, 3) : this.finishOp(code2 === 124 ? 37 : 38, 2);
      return;
    }
    if (code2 === 124 && next === 62) {
      this.finishOp(35, 2);
      return;
    }
    if (next === 61) {
      this.finishOp(26, 2);
      return;
    }
    this.finishOp(code2 === 124 ? 39 : 41, 1);
  }
  readToken_caret() {
    let next = this.input.charCodeAt(this.state.pos + 1);
    next === 61 && !this.state.inType ? this.finishOp(28, 2) : next === 94 && this.hasPlugin(["pipelineOperator", {
      proposal: "hack",
      topicToken: "^^"
    }]) ? (this.finishOp(33, 2), this.input.codePointAt(this.state.pos) === 94 && this.unexpected()) : this.finishOp(40, 1);
  }
  readToken_atSign() {
    this.input.charCodeAt(this.state.pos + 1) === 64 && this.hasPlugin(["pipelineOperator", {
      proposal: "hack",
      topicToken: "@@"
    }]) ? this.finishOp(34, 2) : this.finishOp(22, 1);
  }
  readToken_plus_min(code2) {
    let next = this.input.charCodeAt(this.state.pos + 1);
    if (next === code2) {
      this.finishOp(30, 2);
      return;
    }
    next === 61 ? this.finishOp(26, 2) : this.finishOp(49, 1);
  }
  readToken_lt() {
    let {
      pos
    } = this.state, next = this.input.charCodeAt(pos + 1);
    if (next === 60) {
      if (this.input.charCodeAt(pos + 2) === 61) {
        this.finishOp(26, 3);
        return;
      }
      this.finishOp(47, 2);
      return;
    }
    if (next === 61) {
      this.finishOp(45, 2);
      return;
    }
    this.finishOp(43, 1);
  }
  readToken_gt() {
    let {
      pos
    } = this.state, next = this.input.charCodeAt(pos + 1);
    if (next === 62) {
      let size = this.input.charCodeAt(pos + 2) === 62 ? 3 : 2;
      if (this.input.charCodeAt(pos + size) === 61) {
        this.finishOp(26, size + 1);
        return;
      }
      this.finishOp(48, size);
      return;
    }
    if (next === 61) {
      this.finishOp(45, 2);
      return;
    }
    this.finishOp(44, 1);
  }
  readToken_eq_excl(code2) {
    let next = this.input.charCodeAt(this.state.pos + 1);
    if (next === 61) {
      this.finishOp(42, this.input.charCodeAt(this.state.pos + 2) === 61 ? 3 : 2);
      return;
    }
    if (code2 === 61 && next === 62) {
      this.state.pos += 2, this.finishToken(15);
      return;
    }
    this.finishOp(code2 === 61 ? 25 : 31, 1);
  }
  readToken_question() {
    let next = this.input.charCodeAt(this.state.pos + 1), next2 = this.input.charCodeAt(this.state.pos + 2);
    next === 63 ? next2 === 61 ? this.finishOp(26, 3) : this.finishOp(36, 2) : next === 46 && !(next2 >= 48 && next2 <= 57) ? (this.state.pos += 2, this.finishToken(14)) : (++this.state.pos, this.finishToken(13));
  }
  getTokenFromCode(code2) {
    switch (code2) {
      case 46:
        this.readToken_dot();
        return;
      case 40:
        ++this.state.pos, this.finishToken(6);
        return;
      case 41:
        ++this.state.pos, this.finishToken(7);
        return;
      case 59:
        ++this.state.pos, this.finishToken(9);
        return;
      case 44:
        ++this.state.pos, this.finishToken(8);
        return;
      case 91:
        ++this.state.pos, this.finishToken(0);
        return;
      case 93:
        ++this.state.pos, this.finishToken(1);
        return;
      case 123:
        ++this.state.pos, this.finishToken(2);
        return;
      case 125:
        ++this.state.pos, this.finishToken(4);
        return;
      case 58:
        this.hasPlugin("functionBind") && this.input.charCodeAt(this.state.pos + 1) === 58 ? this.finishOp(11, 2) : (++this.state.pos, this.finishToken(10));
        return;
      case 63:
        this.readToken_question();
        return;
      case 96:
        this.readTemplateToken();
        return;
      case 48: {
        let next = this.input.charCodeAt(this.state.pos + 1);
        if (next === 120 || next === 88) {
          this.readRadixNumber(16);
          return;
        }
        if (next === 111 || next === 79) {
          this.readRadixNumber(8);
          return;
        }
        if (next === 98 || next === 66) {
          this.readRadixNumber(2);
          return;
        }
      }
      case 49:
      case 50:
      case 51:
      case 52:
      case 53:
      case 54:
      case 55:
      case 56:
      case 57:
        this.readNumber(!1);
        return;
      case 34:
      case 39:
        this.readString(code2);
        return;
      case 47:
        this.readToken_slash();
        return;
      case 37:
      case 42:
        this.readToken_mult_modulo(code2);
        return;
      case 124:
      case 38:
        this.readToken_pipe_amp(code2);
        return;
      case 94:
        this.readToken_caret();
        return;
      case 43:
      case 45:
        this.readToken_plus_min(code2);
        return;
      case 60:
        this.readToken_lt();
        return;
      case 62:
        this.readToken_gt();
        return;
      case 61:
      case 33:
        this.readToken_eq_excl(code2);
        return;
      case 126:
        this.finishOp(32, 1);
        return;
      case 64:
        this.readToken_atSign();
        return;
      case 35:
        this.readToken_numberSign();
        return;
      case 92:
        this.readWord();
        return;
      default:
        if (isIdentifierStart(code2)) {
          this.readWord(code2);
          return;
        }
    }
    throw this.raise(Errors.InvalidOrUnexpectedToken, this.state.curPosition(), {
      unexpected: String.fromCodePoint(code2)
    });
  }
  finishOp(type, size) {
    let str = this.input.slice(this.state.pos, this.state.pos + size);
    this.state.pos += size, this.finishToken(type, str);
  }
  readRegexp() {
    let startLoc = this.state.startLoc, start = this.state.start + 1, escaped, inClass, {
      pos
    } = this.state;
    for (; ; ++pos) {
      if (pos >= this.length)
        throw this.raise(Errors.UnterminatedRegExp, createPositionWithColumnOffset(startLoc, 1));
      let ch = this.input.charCodeAt(pos);
      if (isNewLine(ch))
        throw this.raise(Errors.UnterminatedRegExp, createPositionWithColumnOffset(startLoc, 1));
      if (escaped)
        escaped = !1;
      else {
        if (ch === 91)
          inClass = !0;
        else if (ch === 93 && inClass)
          inClass = !1;
        else if (ch === 47 && !inClass)
          break;
        escaped = ch === 92;
      }
    }
    let content = this.input.slice(start, pos);
    ++pos;
    let mods = "", nextPos = () => createPositionWithColumnOffset(startLoc, pos + 2 - start);
    for (; pos < this.length; ) {
      let cp = this.codePointAtPos(pos), char = String.fromCharCode(cp);
      if (VALID_REGEX_FLAGS.has(cp))
        cp === 118 ? mods.includes("u") && this.raise(Errors.IncompatibleRegExpUVFlags, nextPos()) : cp === 117 && mods.includes("v") && this.raise(Errors.IncompatibleRegExpUVFlags, nextPos()), mods.includes(char) && this.raise(Errors.DuplicateRegExpFlags, nextPos());
      else if (isIdentifierChar(cp) || cp === 92)
        this.raise(Errors.MalformedRegExpFlags, nextPos());
      else
        break;
      ++pos, mods += char;
    }
    this.state.pos = pos, this.finishToken(136, {
      pattern: content,
      flags: mods
    });
  }
  readInt(radix, len, forceLen = !1, allowNumSeparator = !0) {
    let {
      n,
      pos
    } = readInt(this.input, this.state.pos, this.state.lineStart, this.state.curLine, radix, len, forceLen, allowNumSeparator, this.errorHandlers_readInt, !1);
    return this.state.pos = pos, n;
  }
  readLiteralInt(radix) {
    let pos = this.state.pos, val = 0, code2;
    for (; ; ) {
      code2 = this.input.charCodeAt(pos);
      let digit;
      if (code2 >= 48 && code2 <= 57)
        digit = code2 - 48;
      else {
        if (digit = (code2 | 32) - 97, digit < 0 || digit > 5) break;
        digit += 10;
      }
      if (digit >= radix) break;
      val = val * radix + digit, ++pos;
    }
    return code2 === 95 || code2 >= 48 && code2 <= 57 ? this.readInt(radix) : pos === this.state.pos ? null : (this.state.pos = pos, val);
  }
  readRadixNumber(radix) {
    let start = this.state.pos, startLoc = this.state.curPosition();
    this.state.pos += 2;
    let val = this.readLiteralInt(radix), end = this.state.pos;
    val == null && this.raise(Errors.InvalidDigit, createPositionWithColumnOffset(startLoc, 2), {
      radix
    });
    let isBigInt = this.input.charCodeAt(this.state.pos) === 110;
    if (isBigInt && ++this.state.pos, isIdentifierStart(this.codePointAtPos(this.state.pos)))
      throw this.raise(Errors.NumberIdentifier, this.state.curPosition());
    if (isBigInt || val !== null && val > Number.MAX_SAFE_INTEGER) {
      let str = this.input.slice(start, end).replaceAll("_", "");
      if (isBigInt) {
        this.finishToken(135, str);
        return;
      }
      val = Number(radix !== 16 && this.optionFlags & 4096 ? str.replace(radix === 2 ? /[2-9]/g : /[89]/g, "0") : str);
    }
    this.finishToken(134, val);
  }
  readNumber(startsWithDot) {
    let start = this.state.pos, startLoc = this.state.curPosition(), isFloat = !1, isOctal = !1, integerValue = startsWithDot ? 0 : this.readLiteralInt(10), hasLeadingZero = this.state.pos - start >= 2 && this.input.charCodeAt(start) === 48;
    if (hasLeadingZero) {
      let integer = this.input.slice(start, this.state.pos);
      if (this.recordStrictModeErrors(Errors.StrictOctalLiteral, startLoc), !this.state.strict) {
        let underscorePos = integer.indexOf("_");
        underscorePos > 0 && this.raise(Errors.ZeroDigitNumericSeparator, createPositionWithColumnOffset(startLoc, underscorePos));
      }
      isOctal = !/[89]/.test(integer);
    }
    let next = this.input.charCodeAt(this.state.pos);
    next === 46 && !isOctal && (++this.state.pos, this.readLiteralInt(10), isFloat = !0, next = this.input.charCodeAt(this.state.pos)), (next === 69 || next === 101) && !isOctal && (next = this.input.charCodeAt(++this.state.pos), (next === 43 || next === 45) && ++this.state.pos, this.readLiteralInt(10) === null && this.raise(Errors.InvalidOrMissingExponent, startLoc), isFloat = !0, next = this.input.charCodeAt(this.state.pos));
    let end = this.state.pos, isBigInt = next === 110;
    if (isBigInt && ((isFloat || hasLeadingZero) && this.raise(Errors.InvalidBigIntLiteral, startLoc), ++this.state.pos), isIdentifierStart(this.codePointAtPos(this.state.pos)))
      throw this.raise(Errors.NumberIdentifier, this.state.curPosition());
    if (!isFloat && !isBigInt && !hasLeadingZero && integerValue <= Number.MAX_SAFE_INTEGER) {
      this.finishToken(134, integerValue);
      return;
    }
    let str = this.input.slice(start, end).replaceAll("_", "");
    if (isBigInt) {
      this.finishToken(135, str);
      return;
    }
    let val = isOctal ? parseInt(str, 8) : parseFloat(str);
    this.finishToken(134, val);
  }
  readCodePoint(throwOnInvalid) {
    let {
      code: code2,
      pos
    } = readCodePoint(this.input, this.state.pos, this.state.lineStart, this.state.curLine, throwOnInvalid, this.errorHandlers_readCodePoint);
    return this.state.pos = pos, code2;
  }
  readString(quote) {
    let {
      str,
      pos,
      curLine,
      lineStart
    } = readStringContents(quote === 34 ? "double" : "single", this.input, this.state.pos + 1, this.state.lineStart, this.state.curLine, this.errorHandlers_readStringContents_string);
    this.state.pos = pos + 1, this.state.lineStart = lineStart, this.state.curLine = curLine, this.finishToken(133, str);
  }
  readTemplateContinuation() {
    this.match(4) || this.unexpected(null, 4), this.state.pos--, this.readTemplateToken();
  }
  readTemplateToken() {
    let opening = this.input[this.state.pos], {
      str,
      firstInvalidLoc,
      pos,
      curLine,
      lineStart
    } = readStringContents("template", this.input, this.state.pos + 1, this.state.lineStart, this.state.curLine, this.errorHandlers_readStringContents_template);
    this.state.pos = pos + 1, this.state.lineStart = lineStart, this.state.curLine = curLine, firstInvalidLoc && (this.state.firstInvalidTemplateEscapePos = new Position(firstInvalidLoc.curLine, firstInvalidLoc.pos - firstInvalidLoc.lineStart, this.sourceToOffsetPos(firstInvalidLoc.pos))), this.input.codePointAt(pos) === 96 ? this.finishToken(20, firstInvalidLoc ? null : opening + str + "`") : (this.state.pos++, this.finishToken(21, firstInvalidLoc ? null : opening + str + "${"));
  }
  recordStrictModeErrors(toParseError, at) {
    if (this.isLookahead) return;
    let index = at.index;
    this.state.strict && !this.state.strictErrors.has(index) ? this.raise(toParseError, at) : this.state.strictErrors.set(index, [toParseError, at]);
  }
  readWord1(firstCode) {
    this.state.containsEsc = !1;
    let word = "", start = this.state.pos, chunkStart = start, {
      input,
      length
    } = this, pos = start;
    for (firstCode !== void 0 && (pos += firstCode <= 65535 ? 1 : 2); pos < length; ) {
      let ch = input.charCodeAt(pos);
      if (ch < 128) {
        if (asciiIdentifierChar[ch] === 1) {
          ++pos;
          continue;
        }
        if (ch !== 92) break;
        this.state.containsEsc = !0, word += input.slice(chunkStart, pos), this.state.pos = pos;
        let escStart = this.state.curPosition(), identifierCheck = pos === start ? isIdentifierStart : isIdentifierChar;
        if (input.charCodeAt(++this.state.pos) !== 117) {
          this.raise(Errors.MissingUnicodeEscape, this.state.curPosition()), chunkStart = this.state.pos - 1, pos = this.state.pos;
          continue;
        }
        ++this.state.pos;
        let esc = this.readCodePoint(!0);
        esc !== null && (identifierCheck(esc) || this.raise(Errors.EscapedCharNotAnIdentifier, escStart), word += String.fromCodePoint(esc)), chunkStart = pos = this.state.pos;
      } else {
        if ((ch & 64512) === 55296 && pos + 1 < length) {
          let trail = input.charCodeAt(pos + 1);
          (trail & 64512) === 56320 && (ch = 65536 + ((ch & 1023) << 10) + (trail & 1023));
        }
        if (isIdentifierChar(ch))
          pos += ch <= 65535 ? 1 : 2;
        else
          break;
      }
    }
    return this.state.pos = pos, word + input.slice(chunkStart, pos);
  }
  readWord(firstCode) {
    let word = this.readWord1(firstCode), type = lookupKeyword(word, firstCode === void 0 ? word.charCodeAt(0) : firstCode);
    type !== void 0 ? this.finishToken(type, tokenLabelName(type)) : this.finishToken(131, word);
  }
  checkKeywordEscapes() {
    let {
      type
    } = this.state;
    tokenIsKeyword(type) && this.state.containsEsc && this.raise(Errors.InvalidEscapedReservedWord, this.state.startLoc, {
      reservedWord: tokenLabelName(type)
    });
  }
  raise(toParseError, at, details = {}) {
    let loc = at instanceof Position ? at : typeof at == "number" ? this.getLoc(at) : this.optionFlags & 256 ? at.loc.start : this.getLoc(at.start), pos = at instanceof Position ? loc.index : typeof at == "number" ? at : at.start, error = toParseError(loc, pos, details);
    if (!(this.optionFlags & 4096)) throw error;
    return this.isLookahead || this.state.errors.push(error), error;
  }
  raiseOverwrite(toParseError, at, details = {}) {
    let loc = at instanceof Position ? at : this.optionFlags & 256 ? at.loc.start : this.getLoc(at.start), pos = at instanceof Position ? loc.index : at.start, errors = this.state.errors;
    for (let i = errors.length - 1; i >= 0; i--) {
      let error = errors[i];
      if (error.pos === pos)
        return errors[i] = toParseError(loc, pos, details);
      if (error.pos < pos) break;
    }
    return this.raise(toParseError, loc, details);
  }
  updateContext(prevType) {
  }
  unexpected(loc, type) {
    throw this.raise(Errors.UnexpectedToken, loc ?? this.state.startLoc, {
      expected: type ? tokenLabelName(type) : null
    });
  }
  expectPlugin(pluginName, loc) {
    if (this.hasPlugin(pluginName))
      return !0;
    throw this.raise(Errors.MissingPlugin, loc ?? this.state.startLoc, {
      missingPlugin: [pluginName]
    });
  }
  expectOnePlugin(pluginNames) {
    if (!pluginNames.some((name) => this.hasPlugin(name)))
      throw this.raise(Errors.MissingOneOfPlugins, this.state.startLoc, {
        missingPlugin: pluginNames
      });
  }
  errorBuilder(error) {
    return (pos, lineStart, curLine) => {
      this.raise(error, buildPosition(pos, lineStart, curLine));
    };
  }
  errorHandlers_readInt = {
    invalidDigit: (pos, lineStart, curLine, radix) => {
      this.raise(Errors.InvalidDigit, buildPosition(pos, lineStart, curLine), {
        radix
      });
    },
    numericSeparatorInEscapeSequence: this.errorBuilder(Errors.NumericSeparatorInEscapeSequence),
    unexpectedNumericSeparator: this.errorBuilder(Errors.UnexpectedNumericSeparator)
  };
  errorHandlers_readCodePoint = {
    ...this.errorHandlers_readInt,
    invalidEscapeSequence: this.errorBuilder(Errors.InvalidEscapeSequence),
    invalidCodePoint: this.errorBuilder(Errors.InvalidCodePoint)
  };
  errorHandlers_readStringContents_string = {
    ...this.errorHandlers_readCodePoint,
    strictNumericEscape: (pos, lineStart, curLine) => {
      this.recordStrictModeErrors(Errors.StrictNumericEscape, buildPosition(pos, lineStart, curLine));
    },
    unterminated: (pos, lineStart, curLine) => {
      throw this.raise(Errors.UnterminatedString, buildPosition(pos - 1, lineStart, curLine));
    }
  };
  errorHandlers_readStringContents_template = {
    ...this.errorHandlers_readCodePoint,
    strictNumericEscape: this.errorBuilder(Errors.StrictNumericEscape),
    unterminated: (pos, lineStart, curLine) => {
      throw this.raise(Errors.UnterminatedTemplate, buildPosition(pos, lineStart, curLine));
    }
  };
}, ClassScope = class {
  privateNames = /* @__PURE__ */ new Set();
  loneAccessors = /* @__PURE__ */ new Map();
  undefinedPrivateNames = /* @__PURE__ */ new Map();
}, ClassScopeHandler = class {
  parser;
  stack = [];
  constructor(parser) {
    this.parser = parser;
  }
  current() {
    return this.stack[this.stack.length - 1];
  }
  enter() {
    this.stack.push(new ClassScope());
  }
  exit() {
    let oldClassScope = this.stack.pop(), current = this.current();
    for (let [name, loc] of Array.from(oldClassScope.undefinedPrivateNames))
      current ? current.undefinedPrivateNames.has(name) || current.undefinedPrivateNames.set(name, loc) : this.parser.raise(Errors.InvalidPrivateFieldResolution, loc, {
        identifierName: name
      });
  }
  declarePrivateName(name, elementType, loc) {
    let {
      privateNames,
      loneAccessors,
      undefinedPrivateNames
    } = this.current(), redefined = privateNames.has(name);
    if (elementType & 3) {
      let accessor = redefined && loneAccessors.get(name);
      if (accessor) {
        let oldStatic = accessor & 4, newStatic = elementType & 4, oldKind = accessor & 3, newKind = elementType & 3;
        redefined = oldKind === newKind || oldStatic !== newStatic, redefined || loneAccessors.delete(name);
      } else redefined || loneAccessors.set(name, elementType);
    }
    redefined && this.parser.raise(Errors.PrivateNameRedeclaration, loc, {
      identifierName: name
    }), privateNames.add(name), undefinedPrivateNames.delete(name);
  }
  usePrivateName(name, loc) {
    let classScope;
    for (classScope of this.stack)
      if (classScope.privateNames.has(name)) return;
    classScope ? classScope.undefinedPrivateNames.set(name, loc) : this.parser.raise(Errors.InvalidPrivateFieldResolution, loc, {
      identifierName: name
    });
  }
}, ExpressionScope = class {
  constructor(type = 0) {
    this.type = type;
  }
  canBeArrowParameterDeclaration() {
    return this.type === 2 || this.type === 1;
  }
  isCertainlyParameterDeclaration() {
    return this.type === 3;
  }
  isInitializer() {
    return this.type === 4;
  }
}, ArrowHeadParsingScope = class extends ExpressionScope {
  declarationErrors = /* @__PURE__ */ new Map();
  constructor(type) {
    super(type);
  }
  recordDeclarationError(ParsingErrorClass, index) {
    this.declarationErrors.set(index, ParsingErrorClass);
  }
  clearDeclarationError(index) {
    this.declarationErrors.delete(index);
  }
  iterateErrors(iterator) {
    this.declarationErrors.forEach(iterator);
  }
}, ExpressionScopeHandler = class {
  parser;
  stack = [new ExpressionScope()];
  constructor(parser) {
    this.parser = parser;
  }
  enter(scope) {
    this.stack.push(scope);
  }
  exit() {
    this.stack.pop();
  }
  canBeInParameters() {
    let scope = this.stack[this.stack.length - 1];
    return scope.canBeArrowParameterDeclaration() || scope.isCertainlyParameterDeclaration();
  }
  recordParameterInitializerError(toParseError, loc) {
    let {
      stack
    } = this, i = stack.length - 1, scope = stack[i];
    for (; !scope.isCertainlyParameterDeclaration(); ) {
      if (scope.canBeArrowParameterDeclaration())
        scope.recordDeclarationError(toParseError, loc);
      else if (!scope.isInitializer())
        return;
      scope = stack[--i];
    }
    this.parser.raise(toParseError, loc);
  }
  recordArrowParameterBindingError(error, node) {
    let {
      stack
    } = this, scope = stack[stack.length - 1], origin = node.start;
    if (scope.isCertainlyParameterDeclaration())
      this.parser.raise(error, origin);
    else if (scope.canBeArrowParameterDeclaration())
      scope.recordDeclarationError(error, origin);
    else
      return;
  }
  recordAsyncArrowParametersError(at) {
    let {
      stack
    } = this;
    for (let i = stack.length - 1; ; i--) {
      let scope = stack[i];
      if (scope.canBeArrowParameterDeclaration())
        scope.type === 2 && scope.recordDeclarationError(Errors.AwaitBindingIdentifier, at);
      else if (!scope.isInitializer())
        return;
    }
  }
  validateAsPattern() {
    let {
      stack
    } = this, currentScope = stack[stack.length - 1];
    currentScope.canBeArrowParameterDeclaration() && currentScope.iterateErrors((toParseError, key) => {
      this.parser.raise(toParseError, key);
      for (let i = stack.length - 2; ; i--) {
        let scope = stack[i];
        if (scope.canBeArrowParameterDeclaration())
          scope.clearDeclarationError(key);
        else if (!scope.isInitializer())
          break;
      }
    });
  }
};
function newArrowHeadScope() {
  return new ArrowHeadParsingScope(1);
}
function newAsyncArrowScope() {
  return new ArrowHeadParsingScope(2);
}
var sharedExpressionScope = new ExpressionScope(), parameterDeclarationScope = new ExpressionScope(3), initializerScope = new ExpressionScope(4), ProductionParameterHandler = class {
  stacks = [];
  enter(flags) {
    this.stacks.push(flags);
  }
  exit() {
    this.stacks.pop();
  }
  currentFlags() {
    return this.stacks[this.stacks.length - 1];
  }
  get hasAwait() {
    return (this.currentFlags() & 2) > 0;
  }
  get allowsTopLevelAwait() {
    return (this.currentFlags() & 32) > 0;
  }
  get hasYield() {
    return (this.currentFlags() & 1) > 0;
  }
  get hasReturn() {
    return (this.currentFlags() & 4) > 0;
  }
  get hasIn() {
    return (this.currentFlags() & 8) > 0;
  }
  get inFSharpPipelineDirectBody() {
    return (this.currentFlags() & 16) === 0;
  }
};
function functionFlags(isAsync, isGenerator) {
  return (isAsync ? 2 : 0) | (isGenerator ? 1 : 0);
}
var UtilParser = class extends Tokenizer {
  addExtra(node, key, value, enumerable = !0) {
    if (!node) return;
    let {
      extra
    } = node;
    extra == null && (extra = {}, node.extra = extra), enumerable ? extra[key] = value : Object.defineProperty(extra, key, {
      enumerable,
      value
    });
  }
  isContextual(token) {
    return this.state.type === token && !this.state.containsEsc;
  }
  isUnparsedContextual(nameStart, name) {
    if (this.input.startsWith(name, nameStart)) {
      let nextCh = this.input.charCodeAt(nameStart + name.length);
      return !(isIdentifierChar(nextCh) || nextCh === 92 || (nextCh & 64512) === 55296);
    }
    return !1;
  }
  isLookaheadContextual(name) {
    let next = this.nextTokenStart();
    return this.isUnparsedContextual(next, name);
  }
  eatContextual(token) {
    return this.isContextual(token) ? (this.next(), !0) : !1;
  }
  expectContextual(token, toParseError) {
    if (!this.eatContextual(token)) {
      if (toParseError != null)
        throw this.raise(toParseError, this.state.startLoc);
      this.unexpected(null, token);
    }
  }
  canInsertSemicolon() {
    return this.match(138) || this.match(4) || this.hasPrecedingLineBreak();
  }
  hasPrecedingLineBreak() {
    return hasNewLine(this.input, this.offsetToSourcePos(this.state.lastTokEndLoc.index), this.state.start);
  }
  hasFollowingLineBreak() {
    return hasNewLine(this.input, this.state.end, this.nextTokenStart());
  }
  isLineTerminator() {
    return this.eat(9) || this.canInsertSemicolon();
  }
  semicolon(allowAsi = !0) {
    (allowAsi ? this.isLineTerminator() : this.eat(9)) || this.raise(Errors.MissingSemicolon, this.state.lastTokEndLoc);
  }
  expect(type, loc) {
    this.eat(type) || this.unexpected(loc, type);
  }
  snapshotScopeStacks() {
    return {
      scopeDepth: this.scope.scopeStack.length,
      prodParamDepth: this.prodParam.stacks.length,
      classScopeDepth: this.classScope.stack.length,
      expressionScopeDepth: this.expressionScope.stack.length
    };
  }
  restoreScopeStacks(snapshot) {
    let {
      scope
    } = this;
    for (; scope.scopeStack.length > snapshot.scopeDepth; ) scope.exit();
    this.prodParam.stacks.length = snapshot.prodParamDepth, this.classScope.stack.length = snapshot.classScopeDepth, this.expressionScope.stack.length = snapshot.expressionScopeDepth;
  }
  tryParse(fn, oldState = this.state.clone()) {
    let abortSignal = {
      node: null
    }, scopeStacksSnapshot = this.snapshotScopeStacks();
    try {
      let node = fn((node2 = null) => {
        throw abortSignal.node = node2, abortSignal;
      });
      if (this.state.errors.length > oldState.errors.length) {
        let failState = this.state;
        return this.state = oldState, this.state.tokensLength = failState.tokensLength, {
          node,
          error: failState.errors[oldState.errors.length],
          thrown: !1,
          aborted: !1,
          failState
        };
      }
      return {
        node,
        error: null,
        thrown: !1,
        aborted: !1,
        failState: null
      };
    } catch (error) {
      let failState = this.state;
      if (this.state = oldState, this.restoreScopeStacks(scopeStacksSnapshot), error instanceof SyntaxError)
        return {
          node: null,
          error,
          thrown: !0,
          aborted: !1,
          failState
        };
      if (error === abortSignal)
        return {
          node: abortSignal.node,
          error: null,
          thrown: !1,
          aborted: !0,
          failState
        };
      throw error;
    }
  }
  checkExpressionErrors(refExpressionErrors, andThrow) {
    if (!refExpressionErrors) return !1;
    let {
      shorthandAssignLoc,
      doubleProtoLoc,
      privateKeyLoc,
      optionalParametersLoc,
      voidPatternLoc
    } = refExpressionErrors, hasErrors = !!shorthandAssignLoc || !!doubleProtoLoc || !!optionalParametersLoc || !!privateKeyLoc || !!voidPatternLoc;
    if (!andThrow)
      return hasErrors;
    shorthandAssignLoc != null && this.raise(Errors.InvalidCoverInitializedName, shorthandAssignLoc), doubleProtoLoc != null && this.raise(Errors.DuplicateProto, doubleProtoLoc), privateKeyLoc != null && this.raise(Errors.UnexpectedPrivateField, privateKeyLoc), optionalParametersLoc != null && this.unexpected(optionalParametersLoc), voidPatternLoc != null && this.raise(Errors.InvalidCoverDiscardElement, voidPatternLoc);
  }
  isLiteralPropertyName() {
    return tokenIsLiteralPropertyName(this.state.type);
  }
  isPrivateName(node) {
    return node.type === "PrivateName";
  }
  getPrivateNameSV(node) {
    return node.id.name;
  }
  hasPropertyAsPrivateName(node) {
    return (node.type === "MemberExpression" || node.type === "OptionalMemberExpression") && this.isPrivateName(node.property);
  }
  isObjectProperty(node) {
    return node.type === "ObjectProperty";
  }
  isObjectMethod(node) {
    return node.type === "ObjectMethod";
  }
  initializeScopes(inModule = this.options.sourceType === "module") {
    let oldLabels = this.state.labels;
    this.state.labels = [];
    let oldExportedIdentifiers = this.exportedIdentifiers;
    this.exportedIdentifiers = /* @__PURE__ */ new Set();
    let oldInModule = this.inModule;
    this.inModule = inModule;
    let oldScope = this.scope, ScopeHandler2 = this.getScopeHandler();
    this.scope = new ScopeHandler2(this, inModule);
    let oldProdParam = this.prodParam;
    this.prodParam = new ProductionParameterHandler();
    let oldClassScope = this.classScope;
    this.classScope = new ClassScopeHandler(this);
    let oldExpressionScope = this.expressionScope;
    return this.expressionScope = new ExpressionScopeHandler(this), () => {
      this.state.labels = oldLabels, this.exportedIdentifiers = oldExportedIdentifiers, this.inModule = oldInModule, this.scope = oldScope, this.prodParam = oldProdParam, this.classScope = oldClassScope, this.expressionScope = oldExpressionScope;
    };
  }
  enterInitialScopes() {
    let paramFlags = 0;
    (this.inModule || this.optionFlags & 1) && (paramFlags |= 34), this.optionFlags & 32 && (paramFlags |= 1);
    let isCommonJS = !this.inModule && this.options.sourceType === "commonjs";
    (isCommonJS || this.optionFlags & 2) && (paramFlags |= 4), this.prodParam.enter(paramFlags);
    let scopeFlags = isCommonJS ? 514 : 1;
    this.optionFlags & 4 && (scopeFlags |= 512), this.optionFlags & 16 && (scopeFlags |= 48), this.scope.enter(scopeFlags);
  }
  checkDestructuringPrivate(refExpressionErrors) {
    let {
      privateKeyLoc
    } = refExpressionErrors;
    privateKeyLoc !== null && this.expectPlugin("destructuringPrivate", privateKeyLoc);
  }
}, ExpressionErrors = class {
  shorthandAssignLoc = null;
  doubleProtoLoc = null;
  privateKeyLoc = null;
  optionalParametersLoc = null;
  voidPatternLoc = null;
}, Node = class {
  constructor(optionFlags, filename, pos, loc) {
    this.start = pos, this.end = 0, loc !== void 0 && (this.loc = new SourceLocation(loc)), optionFlags & 128 && (this.range = [pos, 0]), loc !== void 0 && filename && (this.loc.filename = filename);
  }
  type = "";
}, NodePrototype = Node.prototype, NodeUtils = class extends UtilParser {
  createPosition(loc) {
    return loc;
  }
  startNode() {
    return this.startNodeAt(this.state.startLoc);
  }
  startNodeAt(loc) {
    this.setLoc(loc);
    let {
      optionFlags,
      filename
    } = this;
    return optionFlags & 256 ? new Node(optionFlags, filename, loc.index, this.createPosition(loc)) : new Node(optionFlags, filename, loc.index);
  }
  startNodeAtNode(type) {
    let {
      optionFlags,
      filename
    } = this;
    return optionFlags & 256 ? new Node(optionFlags, filename, type.start, type.loc.start) : new Node(optionFlags, filename, type.start);
  }
  finishNode(node, type) {
    return this.finishNodeAt(node, type, this.state.lastTokEndLoc);
  }
  finishNodeAt(node, type, endLoc) {
    node.type = type, node.end = endLoc.index;
    let {
      optionFlags
    } = this;
    return optionFlags & 256 && (node.loc.end = this.createPosition(endLoc)), optionFlags & 128 && (node.range[1] = endLoc.index), optionFlags & 8192 && this.processComment(node), node;
  }
  finishNodeAtNode(node, type, endNode) {
    node.type = type, node.end = endNode.end;
    let {
      optionFlags
    } = this;
    return optionFlags & 256 && (node.loc.end = endNode.loc.end), optionFlags & 128 && (node.range[1] = node.end), optionFlags & 8192 && this.processComment(node), node;
  }
  resetStartLocation(node, startLoc) {
    node.start = startLoc.index;
    let {
      optionFlags
    } = this;
    optionFlags & 256 && (node.loc.start = this.createPosition(startLoc)), optionFlags & 128 && (node.range[0] = startLoc.index);
  }
  resetEndLocation(node, endLoc = this.state.lastTokEndLoc) {
    node.end = endLoc.index;
    let {
      optionFlags
    } = this;
    optionFlags & 256 && (node.loc.end = this.createPosition(endLoc)), optionFlags & 128 && (node.range[1] = endLoc.index);
  }
  resetStartLocationFromNode(node, locationNode) {
    node.start = locationNode.start;
    let {
      optionFlags
    } = this;
    optionFlags & 256 && (node.loc.start = locationNode.loc.start), optionFlags & 128 && (node.range[0] = locationNode.start);
  }
  resetEndLocationFromNode(node, locationNode) {
    node.end = locationNode.end;
    let {
      optionFlags
    } = this;
    optionFlags & 256 && (node.loc.end = locationNode.loc.end), optionFlags & 128 && (node.range[1] = locationNode.end);
  }
  castNodeTo(node, type) {
    return node.type = type, node;
  }
  cloneIdentifier(node) {
    let {
      type,
      start,
      end,
      loc,
      range,
      name
    } = node, cloned = Object.create(NodePrototype);
    return cloned.type = type, cloned.start = start, cloned.end = end, cloned.loc = loc, cloned.range = range, cloned.name = name, node.extra && (cloned.extra = node.extra), cloned;
  }
  cloneStringLiteral(node) {
    let {
      type,
      start,
      end,
      loc,
      range,
      extra
    } = node, cloned = Object.create(NodePrototype);
    return cloned.type = type, cloned.start = start, cloned.end = end, cloned.loc = loc, cloned.range = range, cloned.extra = extra, cloned.value = node.value, cloned;
  }
}, unwrapParenthesizedExpression = (node) => node.type === "ParenthesizedExpression" ? unwrapParenthesizedExpression(node.expression) : node, LValParser = class extends NodeUtils {
  raiseOnce(toParseError, node) {
    let {
      errors
    } = this.state, length = errors.length, error = this.raise(toParseError, node);
    if (errors.length !== length) {
      for (let i = length - 1; i >= 0; i--)
        if (errors[i].pos === error.pos && errors[i].reasonCode === error.reasonCode) {
          errors.pop();
          return;
        }
    }
  }
  toAssignable(node, isLHS = !1) {
    let parenthesized;
    switch ((node.type === "ParenthesizedExpression" || node.extra?.parenthesized) && (parenthesized = unwrapParenthesizedExpression(node), isLHS ? parenthesized.type === "Identifier" ? this.expressionScope.recordArrowParameterBindingError(Errors.InvalidParenthesizedAssignment, node) : parenthesized.type !== "CallExpression" && parenthesized.type !== "MemberExpression" && !this.isOptionalMemberExpression(parenthesized) && this.raiseOnce(Errors.InvalidParenthesizedAssignment, node) : this.raiseOnce(Errors.InvalidParenthesizedAssignment, node)), node.type) {
      case "Identifier":
      case "ObjectPattern":
      case "ArrayPattern":
      case "AssignmentPattern":
      case "RestElement":
      case "VoidPattern":
        break;
      case "ObjectExpression":
        this.castNodeTo(node, "ObjectPattern");
        for (let i = 0, length = node.properties.length, last = length - 1; i < length; i++) {
          let prop = node.properties[i], isLast = i === last;
          this.toAssignableObjectExpressionProp(prop, isLast, isLHS), isLast && prop.type === "RestElement" && node.extra?.trailingCommaLoc && this.raise(Errors.RestTrailingComma, node.extra.trailingCommaLoc);
        }
        break;
      case "ObjectProperty": {
        let {
          key,
          value
        } = node;
        this.isPrivateName(key) && this.classScope.usePrivateName(this.getPrivateNameSV(key), key.start), this.toAssignable(value, isLHS);
        break;
      }
      case "SpreadElement":
        throw new Error("Internal @babel/parser error (this is a bug, please report it). SpreadElement should be converted by .toAssignable's caller.");
      case "ArrayExpression":
        this.castNodeTo(node, "ArrayPattern"), this.toAssignableList(node.elements, node.extra?.trailingCommaLoc, isLHS);
        break;
      case "AssignmentExpression":
        node.operator !== "=" && this.raise(Errors.MissingEqInAssignment, this.optionFlags & 256 ? node.left.loc.end : node.left), this.castNodeTo(node, "AssignmentPattern"), delete node.operator, node.left.type === "VoidPattern" && this.raise(Errors.VoidPatternInitializer, node.left), this.toAssignable(node.left, isLHS);
        break;
      case "ParenthesizedExpression":
        this.toAssignable(parenthesized, isLHS);
        break;
    }
  }
  toAssignableObjectExpressionProp(prop, isLast, isLHS) {
    if (prop.type === "ObjectMethod")
      this.raise(prop.kind === "get" || prop.kind === "set" ? Errors.PatternHasAccessor : Errors.PatternHasMethod, prop.key);
    else if (prop.type === "SpreadElement") {
      this.castNodeTo(prop, "RestElement");
      let arg = prop.argument;
      this.checkToRestConversion(arg, !1), this.toAssignable(arg, isLHS), isLast || this.raise(Errors.RestTrailingComma, prop);
    } else
      this.toAssignable(prop, isLHS);
  }
  toAssignableList(exprList, trailingCommaLoc, isLHS) {
    let end = exprList.length - 1;
    for (let i = 0; i <= end; i++) {
      let elt = exprList[i];
      elt && (this.toAssignableListItem(exprList, i, isLHS), elt.type === "RestElement" && (i < end ? this.raise(Errors.RestTrailingComma, elt) : trailingCommaLoc && this.raise(Errors.RestTrailingComma, trailingCommaLoc)));
    }
  }
  toAssignableListItem(exprList, index, isLHS) {
    let node = exprList[index];
    if (node.type === "SpreadElement") {
      this.castNodeTo(node, "RestElement");
      let arg = node.argument;
      this.checkToRestConversion(arg, !0), this.toAssignable(arg, isLHS);
    } else
      this.toAssignable(node, isLHS);
  }
  isAssignable(node, isBinding) {
    switch (node.type) {
      case "Identifier":
      case "ObjectPattern":
      case "ArrayPattern":
      case "AssignmentPattern":
      case "RestElement":
      case "VoidPattern":
        return !0;
      case "ObjectExpression": {
        let last = node.properties.length - 1;
        return node.properties.every((prop, i) => prop.type !== "ObjectMethod" && (i === last || prop.type !== "SpreadElement") && this.isAssignable(prop, isBinding));
      }
      case "ObjectProperty":
        return this.isAssignable(node.value, isBinding);
      case "SpreadElement":
        return this.isAssignable(node.argument, isBinding);
      case "ArrayExpression":
        return node.elements.every((element) => element === null || this.isAssignable(element, isBinding));
      case "AssignmentExpression":
        return node.operator === "=" && (!isBinding || this.isAssignable(node.left, isBinding));
      case "ParenthesizedExpression":
        return this.isAssignable(node.expression, isBinding);
      case "MemberExpression":
      case "OptionalMemberExpression":
        return !isBinding;
      default:
        return !1;
    }
  }
  toReferencedList(exprList, isParenthesizedExpr) {
    return exprList;
  }
  parseSpread(refExpressionErrors) {
    let node = this.startNode();
    return this.next(), node.argument = this.parseMaybeAssignAllowIn(refExpressionErrors), this.finishNode(node, "SpreadElement");
  }
  parseRestBinding() {
    let node = this.startNode();
    this.next();
    let argument = this.parseBindingAtom();
    return argument.type === "VoidPattern" && this.raise(Errors.UnexpectedVoidPattern, argument), node.argument = argument, this.finishNode(node, "RestElement");
  }
  parseBindingAtom() {
    switch (this.state.type) {
      case 0: {
        let node = this.startNode();
        return this.next(), node.elements = this.parseBindingList(1, 93, 1), this.finishNode(node, "ArrayPattern");
      }
      case 2:
        return this.parseObjectLike(4, !0);
      case 84:
        return this.parseVoidPattern(null);
    }
    return this.parseIdentifier();
  }
  parseBindingList(close, closeCharCode, flags) {
    let allowEmpty = flags & 1, elts = [], first = !0;
    for (; !this.eat(close); )
      if (first ? first = !1 : this.expect(8), allowEmpty && this.match(8))
        elts.push(null);
      else {
        if (this.eat(close))
          break;
        if (this.match(17)) {
          let rest = this.parseRestBinding();
          if (flags & 2 && (rest = this.parseFunctionParamType(rest)), elts.push(rest), !this.checkCommaAfterRest(closeCharCode)) {
            this.expect(close);
            break;
          }
        } else {
          let decorators = [];
          if (flags & 2)
            for (this.match(22) && this.hasPlugin("decorators") && this.raise(Errors.UnsupportedParameterDecorator, this.state.startLoc); this.match(22); )
              decorators.push(this.parseDecorator());
          elts.push(this.parseBindingElement(flags, decorators));
        }
      }
    return elts;
  }
  parseBindingRestProperty(prop) {
    return this.next(), this.hasPlugin("discardBinding") && this.match(84) ? (prop.argument = this.parseVoidPattern(null), this.raise(Errors.UnexpectedVoidPattern, prop.argument)) : prop.argument = this.parseIdentifier(), this.checkCommaAfterRest(125), this.finishNode(prop, "RestElement");
  }
  parseBindingProperty() {
    let {
      type,
      startLoc
    } = this.state;
    if (type === 17)
      return this.parseBindingRestProperty(this.startNode());
    let prop = this.startNode();
    return type === 137 ? (this.expectPlugin("destructuringPrivate", startLoc), this.classScope.usePrivateName(this.state.value, startLoc), prop.key = this.parsePrivateName()) : this.parsePropertyName(prop), prop.method = !1, this.parseObjPropValue(prop, startLoc, !1, !1, !0, !1);
  }
  parseBindingElement(flags, decorators) {
    let {
      startLoc
    } = this.state, left = this.parseMaybeDefault();
    return flags & 2 && this.parseFunctionParamType(left), decorators.length && (left.decorators = decorators, this.resetStartLocationFromNode(left, decorators[0])), this.parseMaybeDefault(startLoc, left);
  }
  parseFunctionParamType(param) {
    return param;
  }
  parseMaybeDefault(startLoc, left) {
    if (startLoc ??= this.state.startLoc, left = left ?? this.parseBindingAtom(), !this.eat(25)) return left;
    let node = this.startNodeAt(startLoc);
    return left.type === "VoidPattern" && this.raise(Errors.VoidPatternInitializer, left), node.left = left, node.right = this.parseMaybeAssignAllowIn(), this.finishNode(node, "AssignmentPattern");
  }
  isValidLVal(type, disallowCallExpression, isUnparenthesizedInAssign, binding) {
    switch (type) {
      case "AssignmentPattern":
        return "left";
      case "RestElement":
        return "argument";
      case "ObjectProperty":
        return "value";
      case "ParenthesizedExpression":
        return "expression";
      case "ArrayPattern":
        return "elements";
      case "ObjectPattern":
        return "properties";
      case "VoidPattern":
        return !0;
      case "CallExpression":
        if (!disallowCallExpression && !this.state.strict && this.optionFlags & 16384)
          return !0;
    }
    return !1;
  }
  isOptionalMemberExpression(expression) {
    return expression.type === "OptionalMemberExpression";
  }
  checkLVal(expression, ancestor, binding = 64, checkClashes, strictModeChanged = !1, hasParenthesizedAncestor = !1, disallowCallExpression = !1) {
    let type = expression.type;
    if (type === "Identifier") {
      this.checkIdentifier(expression, binding, strictModeChanged, checkClashes);
      return;
    }
    if (this.isObjectMethod(expression)) return;
    let isOptionalMemberExpression = this.isOptionalMemberExpression(expression);
    if (isOptionalMemberExpression || type === "MemberExpression") {
      isOptionalMemberExpression && (this.expectPlugin("optionalChainingAssign", expression.start), ancestor.type !== "AssignmentExpression" && this.raise(Errors.InvalidLhsOptionalChaining, expression, {
        ancestor
      })), binding !== 64 && this.raise(Errors.InvalidPropertyBindingPattern, expression);
      return;
    }
    type === "VoidPattern" && ancestor.type === "CatchClause" && this.raise(Errors.VoidPatternCatchClauseParam, expression);
    let unwrappedExpression = unwrapParenthesizedExpression(expression);
    disallowCallExpression ||= binding !== 64 || unwrappedExpression.type === "CallExpression" && (unwrappedExpression.callee.type === "Import" || unwrappedExpression.callee.type === "Super");
    let validity = this.isValidLVal(type, disallowCallExpression, !(hasParenthesizedAncestor || expression.extra?.parenthesized) && ancestor.type === "AssignmentExpression", binding);
    if (validity === !0) return;
    if (validity === !1) {
      let ParseErrorClass = binding === 64 ? Errors.InvalidLhs : Errors.InvalidLhsBinding;
      this.raise(ParseErrorClass, expression, {
        ancestor
      });
      return;
    }
    let key, isParenthesizedExpression;
    typeof validity == "string" ? (key = validity, isParenthesizedExpression = type === "ParenthesizedExpression") : [key, isParenthesizedExpression] = validity;
    let nextAncestor = type === "ArrayPattern" || type === "ObjectPattern" ? {
      type
    } : ancestor, val = expression[key];
    if (Array.isArray(val))
      for (let child of val)
        child && this.checkLVal(child, nextAncestor, binding, checkClashes, strictModeChanged, isParenthesizedExpression, !0);
    else val && this.checkLVal(val, nextAncestor, binding, checkClashes, strictModeChanged, isParenthesizedExpression, disallowCallExpression);
  }
  checkIdentifier(at, bindingType, strictModeChanged = !1, checkClashes) {
    if (this.checkStrictBindReservedWord(at, bindingType, strictModeChanged), bindingType & 8192 && at.name === "let" && this.raise(Errors.LetInLexicalBinding, at), bindingType & 64 || this.declareNameFromIdentifier(at, bindingType), checkClashes) {
      let size = checkClashes.size;
      checkClashes.add(at.name), checkClashes.size === size && this.raise(Errors.ParamDupe, at);
    }
  }
  checkStrictBindReservedWord(at, bindingType, strictModeChanged = !1) {
    this.state.strict && (strictModeChanged ? isStrictBindReservedWord(at.name, this.inModule) : isStrictBindOnlyReservedWord(at.name)) && (bindingType === 64 ? this.raise(Errors.StrictEvalArguments, at, {
      referenceName: at.name
    }) : this.raise(Errors.StrictEvalArgumentsBinding, at, {
      bindingName: at.name
    }));
  }
  declareNameFromIdentifier(identifier, binding) {
    this.scope.declareName(identifier.name, binding, identifier.start);
  }
  checkToRestConversion(node, allowPattern) {
    switch (node.type) {
      case "ParenthesizedExpression":
        this.checkToRestConversion(node.expression, allowPattern);
        break;
      case "Identifier":
      case "MemberExpression":
        break;
      case "ArrayExpression":
      case "ObjectExpression":
        if (allowPattern) break;
      default:
        this.raise(Errors.InvalidRestAssignmentPattern, node);
    }
  }
  checkCommaAfterRest(close) {
    return this.match(8) ? (this.raise(this.lookaheadCharCode() === close ? Errors.RestTrailingComma : Errors.ElementAfterRest, this.state.startLoc), !0) : !1;
  }
}, reservedTypes = /* @__PURE__ */ new Set(["_", "any", "bool", "boolean", "empty", "extends", "false", "interface", "mixed", "null", "number", "static", "string", "true", "typeof", "void"]), FlowErrorTemplates = {
  AmbiguousConditionalArrow: "Ambiguous expression: wrap the arrow functions in parentheses to disambiguate.",
  AmbiguousDeclareModuleKind: "Found both `declare module.exports` and `declare export` in the same module. Modules can only have 1 since they are either an ES module or they are a CommonJS module.",
  AssignReservedType: ({
    reservedType
  }) => `Cannot overwrite reserved type ${reservedType}.`,
  DeclareClassElement: "The `declare` modifier can only appear on class fields.",
  DeclareClassFieldInitializer: "Initializers are not allowed in fields with the `declare` modifier.",
  DuplicateDeclareModuleExports: "Duplicate `declare module.exports` statement.",
  EnumBooleanMemberNotInitialized: ({
    memberName,
    enumName
  }) => `Boolean enum members need to be initialized. Use either \`${memberName} = true,\` or \`${memberName} = false,\` in enum \`${enumName}\`.`,
  EnumDuplicateMemberName: ({
    memberName,
    enumName
  }) => `Enum member names need to be unique, but the name \`${memberName}\` has already been used before in enum \`${enumName}\`.`,
  EnumInconsistentMemberValues: ({
    enumName
  }) => `Enum \`${enumName}\` has inconsistent member initializers. Either use no initializers, or consistently use literals (either booleans, numbers, or strings) for all member initializers.`,
  EnumInvalidExplicitType: ({
    invalidEnumType,
    enumName
  }) => `Enum type \`${invalidEnumType}\` is not valid. Use one of \`boolean\`, \`number\`, \`string\`, or \`symbol\` in enum \`${enumName}\`.`,
  EnumInvalidExplicitTypeUnknownSupplied: ({
    enumName
  }) => `Supplied enum type is not valid. Use one of \`boolean\`, \`number\`, \`string\`, or \`symbol\` in enum \`${enumName}\`.`,
  EnumInvalidMemberInitializerPrimaryType: ({
    enumName,
    memberName,
    explicitType
  }) => `Enum \`${enumName}\` has type \`${explicitType}\`, so the initializer of \`${memberName}\` needs to be a ${explicitType} literal.`,
  EnumInvalidMemberInitializerSymbolType: ({
    enumName,
    memberName
  }) => `Symbol enum members cannot be initialized. Use \`${memberName},\` in enum \`${enumName}\`.`,
  EnumInvalidMemberInitializerUnknownType: ({
    enumName,
    memberName
  }) => `The enum member initializer for \`${memberName}\` needs to be a literal (either a boolean, number, or string) in enum \`${enumName}\`.`,
  EnumInvalidMemberName: ({
    enumName,
    memberName,
    suggestion
  }) => `Enum member names cannot start with lowercase 'a' through 'z'. Instead of using \`${memberName}\`, consider using \`${suggestion}\`, in enum \`${enumName}\`.`,
  EnumNumberMemberNotInitialized: ({
    enumName,
    memberName
  }) => `Number enum members need to be initialized, e.g. \`${memberName} = 1\` in enum \`${enumName}\`.`,
  EnumStringMemberInconsistentlyInitialized: ({
    enumName
  }) => `String enum members need to consistently either all use initializers, or use no initializers, in enum \`${enumName}\`.`,
  GetterMayNotHaveThisParam: "A getter cannot have a `this` parameter.",
  ImportTypeShorthandOnlyInPureImport: "The `type` and `typeof` keywords on named imports can only be used on regular `import` statements. It cannot be used with `import type` or `import typeof` statements.",
  InexactInsideExact: "Explicit inexact syntax cannot appear inside an explicit exact object type.",
  InexactInsideNonObject: "Explicit inexact syntax cannot appear in class or interface definitions.",
  InexactVariance: "Explicit inexact syntax cannot have variance.",
  InvalidNonTypeImportInDeclareModule: "Imports within a `declare module` body must always be `import type` or `import typeof`.",
  MissingTypeParamDefault: "Type parameter declaration needs a default, since a preceding type parameter declaration has a default.",
  NestedDeclareModule: "`declare module` cannot be used inside another `declare module`.",
  NestedFlowComment: "Cannot have a flow comment inside another flow comment.",
  PatternIsOptional: {
    message: "A binding pattern parameter cannot be optional in an implementation signature."
  },
  SetterMayNotHaveThisParam: "A setter cannot have a `this` parameter.",
  SpreadVariance: "Spread properties cannot have variance.",
  ThisParamAnnotationRequired: "A type annotation is required for the `this` parameter.",
  ThisParamBannedInConstructor: "Constructors cannot have a `this` parameter; constructors don't bind `this` like other functions.",
  ThisParamMayNotBeOptional: "The `this` parameter cannot be optional.",
  ThisParamMustBeFirst: "The `this` parameter must be the first function parameter.",
  ThisParamNoDefault: "The `this` parameter may not have a default value.",
  TypeBeforeInitializer: "Type annotations must come before default assignments, e.g. instead of `age = 25: number` use `age: number = 25`.",
  TypeCastInPattern: "The type cast expression is expected to be wrapped with parenthesis.",
  UnexpectedExplicitInexactInObject: "Explicit inexact syntax must appear at the end of an inexact object.",
  UnexpectedReservedType: ({
    reservedType
  }) => `Unexpected reserved type ${reservedType}.`,
  UnexpectedReservedUnderscore: "`_` is only allowed as a type argument to call or new.",
  UnexpectedSpaceBetweenModuloChecks: "Spaces between `%` and `checks` are not allowed here.",
  UnexpectedSpreadType: "Spread operator cannot appear in class or interface definitions.",
  UnexpectedSubtractionOperand: 'Unexpected token, expected "number" or "bigint".',
  UnexpectedTokenAfterTypeParameter: "Expected an arrow function after this type parameter declaration.",
  UnexpectedTypeParameterBeforeAsyncArrowFunction: "Type parameters must come after the async keyword, e.g. instead of `<T> async () => {}`, use `async <T>() => {}`.",
  UnsupportedDeclareExportKind: ({
    unsupportedExportKind,
    suggestion
  }) => `\`declare export ${unsupportedExportKind}\` is not supported. Use \`${suggestion}\` instead.`,
  UnsupportedStatementInDeclareModule: "Only declares and type imports are allowed inside declare module.",
  UnterminatedFlowComment: "Unterminated flow-comment."
}, FlowErrors = ParseErrorEnum`flow`(FlowErrorTemplates);
function isEsModuleType(bodyElement) {
  return bodyElement.type === "DeclareExportAllDeclaration" || bodyElement.type === "DeclareExportDeclaration" && (!bodyElement.declaration || bodyElement.declaration.type !== "TypeAlias" && bodyElement.declaration.type !== "InterfaceDeclaration");
}
function hasTypeImportKind(node) {
  return node.importKind === "type" || node.importKind === "typeof";
}
var exportSuggestions = {
  const: "declare export var",
  let: "declare export var",
  type: "export type",
  interface: "export interface"
};
function partition(list, test) {
  let list1 = [], list2 = [];
  for (let i = 0; i < list.length; i++)
    (test(list[i], i, list) ? list1 : list2).push(list[i]);
  return [list1, list2];
}
var FLOW_PRAGMA_REGEX = /\*?\s*@((?:no)?flow)\b/, flow = (superClass) => class extends superClass {
  flowPragma = void 0;
  getScopeHandler() {
    return FlowScopeHandler;
  }
  shouldParseTypes() {
    return this.getPluginOption("flow", "all") || this.flowPragma === "flow";
  }
  finishToken(type, val) {
    type !== 133 && type !== 9 && type !== 24 && this.flowPragma === void 0 && (this.flowPragma = null), super.finishToken(type, val);
  }
  addComment(comment) {
    if (this.flowPragma === void 0) {
      let matches = FLOW_PRAGMA_REGEX.exec(comment.value);
      if (matches) if (matches[1] === "flow")
        this.flowPragma = "flow";
      else if (matches[1] === "noflow")
        this.flowPragma = "noflow";
      else
        throw new Error("Unexpected flow pragma");
    }
    super.addComment(comment);
  }
  flowParseTypeInitialiser(tok) {
    let oldInType = this.state.inType;
    this.state.inType = !0, this.expect(tok || 10);
    let type = this.flowParseType();
    return this.state.inType = oldInType, type;
  }
  flowParsePredicate() {
    let node = this.startNode(), moduloLoc = this.state.startLoc;
    return this.next(), this.expectContextual(109), this.state.lastTokStartLoc.index > moduloLoc.index + 1 && this.raise(FlowErrors.UnexpectedSpaceBetweenModuloChecks, moduloLoc), this.eat(6) ? (node.value = super.parseExpression(), this.expect(7), this.finishNode(node, "DeclaredPredicate")) : this.finishNode(node, "InferredPredicate");
  }
  flowParseTypeAndPredicateInitialiser(allowLonePredicate) {
    let oldInType = this.state.inType;
    this.state.inType = !0, this.expect(10);
    let type = null, predicate = null;
    return allowLonePredicate && this.match(50) ? (this.state.inType = oldInType, predicate = this.flowParsePredicate()) : (type = this.flowParseType(), this.state.inType = oldInType, this.match(50) && (predicate = this.flowParsePredicate())), [type, predicate];
  }
  flowParseDeclareClass(node) {
    return this.next(), this.flowParseInterfaceish(node, !0), this.finishNode(node, "DeclareClass");
  }
  flowParseDeclareFunction(node) {
    this.next();
    let id = node.id = this.parseIdentifier(), typeNode = this.startNode(), typeContainer = this.startNode();
    this.match(43) ? typeNode.typeParameters = this.flowParseTypeParameterDeclaration() : typeNode.typeParameters = null, this.expect(6);
    let tmp = this.flowParseFunctionTypeParams();
    return typeNode.params = tmp.params, typeNode.rest = tmp.rest, typeNode.this = tmp._this, this.expect(7), [typeNode.returnType, node.predicate] = this.flowParseTypeAndPredicateInitialiser(!1), typeContainer.typeAnnotation = this.finishNode(typeNode, "FunctionTypeAnnotation"), id.typeAnnotation = this.finishNode(typeContainer, "TypeAnnotation"), this.resetEndLocation(id), this.semicolon(), this.scope.declareName(node.id.name, 2048, node.id.start), this.finishNode(node, "DeclareFunction");
  }
  flowParseDeclare(node, insideModule) {
    if (this.match(76))
      return this.flowParseDeclareClass(node);
    if (this.match(64))
      return this.flowParseDeclareFunction(node);
    if (this.match(70))
      return this.flowParseDeclareVariable(node);
    if (this.eatContextual(126))
      return this.match(12) ? this.flowParseDeclareModuleExports(node) : (insideModule && this.raise(FlowErrors.NestedDeclareModule, this.state.lastTokStartLoc), this.flowParseDeclareModule(node));
    if (this.isContextual(129))
      return this.flowParseDeclareTypeAlias(node);
    if (this.isContextual(130))
      return this.flowParseDeclareOpaqueType(node);
    if (this.isContextual(128))
      return this.flowParseDeclareInterface(node);
    if (this.match(78))
      return this.flowParseDeclareExportDeclaration(node, insideModule);
    throw this.unexpected();
  }
  flowParseDeclareVariable(node) {
    return this.next(), node.id = this.flowParseTypeAnnotatableIdentifier(), this.scope.declareName(node.id.name, 5, node.id.start), this.semicolon(), this.finishNode(node, "DeclareVariable");
  }
  flowParseDeclareModule(node) {
    this.scope.enter(0), this.match(133) ? node.id = super.parseExprAtom() : node.id = this.parseIdentifier();
    let bodyNode = this.startNode(), body = bodyNode.body = [];
    for (this.expect(2); !this.match(4); ) {
      let bodyNode2 = this.startNode();
      this.match(79) ? (this.next(), !this.isContextual(129) && !this.match(83) && this.raise(FlowErrors.InvalidNonTypeImportInDeclareModule, this.state.lastTokStartLoc), body.push(super.parseImport(bodyNode2))) : (this.expectContextual(124, FlowErrors.UnsupportedStatementInDeclareModule), body.push(this.flowParseDeclare(bodyNode2, !0)));
    }
    this.scope.exit(), this.expect(4), node.body = this.finishNode(bodyNode, "BlockStatement");
    let kind = null, hasModuleExport = !1;
    return body.forEach((bodyElement) => {
      isEsModuleType(bodyElement) ? (kind === "CommonJS" && this.raise(FlowErrors.AmbiguousDeclareModuleKind, bodyElement), kind = "ES") : bodyElement.type === "DeclareModuleExports" && (hasModuleExport && this.raise(FlowErrors.DuplicateDeclareModuleExports, bodyElement), kind === "ES" && this.raise(FlowErrors.AmbiguousDeclareModuleKind, bodyElement), kind = "CommonJS", hasModuleExport = !0);
    }), node.kind = kind || "CommonJS", this.finishNode(node, "DeclareModule");
  }
  flowParseDeclareExportDeclaration(node, insideModule) {
    if (this.expect(78), this.eat(61))
      return this.match(64) || this.match(76) ? node.declaration = this.flowParseDeclare(this.startNode()) : (node.declaration = this.flowParseType(), this.semicolon()), node.default = !0, this.finishNode(node, "DeclareExportDeclaration");
    if (this.match(71) || this.isLet() || (this.isContextual(129) || this.isContextual(128)) && !insideModule) {
      let label = this.state.value;
      throw this.raise(FlowErrors.UnsupportedDeclareExportKind, this.state.startLoc, {
        unsupportedExportKind: label,
        suggestion: exportSuggestions[label]
      });
    }
    if (this.match(70) || this.match(64) || this.match(76) || this.isContextual(130))
      return node.declaration = this.flowParseDeclare(this.startNode()), node.default = !1, this.finishNode(node, "DeclareExportDeclaration");
    if (this.match(51) || this.match(2) || this.isContextual(128) || this.isContextual(129) || this.isContextual(130)) {
      let result = this.parseExport(node, null);
      return result.type === "ExportNamedDeclaration" ? (result.default = !1, delete result.exportKind, this.castNodeTo(result, "DeclareExportDeclaration")) : this.castNodeTo(result, "DeclareExportAllDeclaration");
    }
    throw this.unexpected();
  }
  flowParseDeclareModuleExports(node) {
    return this.next(), this.expectContextual(110), node.typeAnnotation = this.flowParseTypeAnnotation(), this.semicolon(), this.finishNode(node, "DeclareModuleExports");
  }
  flowParseDeclareTypeAlias(node) {
    this.next();
    let finished = this.flowParseTypeAlias(node);
    return this.castNodeTo(finished, "DeclareTypeAlias"), finished;
  }
  flowParseDeclareOpaqueType(node) {
    return this.next(), this.flowParseOpaqueType(node, !0);
  }
  flowParseDeclareInterface(node) {
    return this.next(), this.flowParseInterfaceish(node, !1), this.finishNode(node, "DeclareInterface");
  }
  flowParseInterfaceish(node, isClass) {
    if (node.id = this.flowParseRestrictedIdentifier(!isClass, !0), this.scope.declareName(node.id.name, isClass ? 17 : 8201, node.id.start), this.match(43) ? node.typeParameters = this.flowParseTypeParameterDeclaration() : node.typeParameters = null, node.extends = [], this.eat(77))
      do
        node.extends.push(this.flowParseInterfaceExtends());
      while (!isClass && this.eat(8));
    if (isClass) {
      let implemented = [], mixins = [];
      if (this.eatContextual(116))
        do
          mixins.push(this.flowParseInterfaceExtends());
        while (this.eat(8));
      if (this.eatContextual(112))
        do
          implemented.push(this.flowParseClassImplements());
        while (this.eat(8));
      node.implements = implemented, node.mixins = mixins;
    }
    node.body = this.flowParseObjectType({
      allowStatic: isClass,
      allowExact: !1,
      allowSpread: !1,
      allowProto: isClass,
      allowInexact: !1
    });
  }
  flowParseInterfaceExtends() {
    let node = this.startNode();
    return node.id = this.flowParseQualifiedTypeIdentifier(), this.match(43) ? node.typeParameters = this.flowParseTypeParameterInstantiation() : node.typeParameters = null, this.finishNode(node, "InterfaceExtends");
  }
  flowParseInterface(node) {
    return this.flowParseInterfaceish(node, !1), this.finishNode(node, "InterfaceDeclaration");
  }
  checkNotUnderscore(word) {
    word === "_" && this.raise(FlowErrors.UnexpectedReservedUnderscore, this.state.startLoc);
  }
  checkReservedType(word, startLoc, declaration) {
    reservedTypes.has(word) && this.raise(declaration ? FlowErrors.AssignReservedType : FlowErrors.UnexpectedReservedType, startLoc, {
      reservedType: word
    });
  }
  flowParseRestrictedIdentifierName(liberal, declaration) {
    return this.checkReservedType(this.state.value, this.state.startLoc, declaration), this.parseIdentifierName(liberal);
  }
  flowParseRestrictedIdentifier(liberal, declaration) {
    let node = this.startNode(), name = this.flowParseRestrictedIdentifierName(liberal, declaration);
    return this.createIdentifier(node, name);
  }
  flowParseTypeAlias(node) {
    return node.id = this.flowParseRestrictedIdentifier(!1, !0), this.scope.declareName(node.id.name, 8201, node.id.start), this.match(43) ? node.typeParameters = this.flowParseTypeParameterDeclaration() : node.typeParameters = null, node.right = this.flowParseTypeInitialiser(25), this.semicolon(), this.finishNode(node, "TypeAlias");
  }
  flowParseOpaqueType(node, declare) {
    return this.expectContextual(129), node.id = this.flowParseRestrictedIdentifier(!0, !0), this.scope.declareName(node.id.name, 8201, node.id.start), this.match(43) ? node.typeParameters = this.flowParseTypeParameterDeclaration() : node.typeParameters = null, node.supertype = null, this.match(10) && (node.supertype = this.flowParseTypeInitialiser(10)), node.impltype = null, declare || (node.impltype = this.flowParseTypeInitialiser(25)), this.semicolon(), this.finishNode(node, declare ? "DeclareOpaqueType" : "OpaqueType");
  }
  flowParseTypeParameterBound() {
    if (this.match(10) || this.isContextual(77)) {
      let node = this.startNode();
      return this.next(), node.typeAnnotation = this.flowParseType(), this.finishNode(node, "TypeAnnotation");
    }
  }
  flowParseTypeParameter(requireDefault = !1) {
    let nodeStartLoc = this.state.startLoc, node = this.startNode(), variance = this.flowParseVariance();
    return node.name = this.flowParseRestrictedIdentifierName(), node.variance = variance, node.bound = this.flowParseTypeParameterBound(), this.match(25) ? (this.eat(25), node.default = this.flowParseType()) : requireDefault && this.raise(FlowErrors.MissingTypeParamDefault, nodeStartLoc), this.finishNode(node, "TypeParameter");
  }
  flowParseTypeParameterDeclaration() {
    let oldInType = this.state.inType, node = this.startNode();
    node.params = [], this.state.inType = !0, this.match(43) || this.match(141) ? this.next() : this.unexpected();
    let defaultRequired = !1;
    do {
      let typeParameter = this.flowParseTypeParameter(defaultRequired);
      node.params.push(typeParameter), typeParameter.default && (defaultRequired = !0), this.match(44) || this.expect(8);
    } while (!this.match(44));
    return this.expect(44), this.state.inType = oldInType, this.finishNode(node, "TypeParameterDeclaration");
  }
  flowInTopLevelContext(cb) {
    if (this.curContext() !== types.brace) {
      let oldContext = this.state.context;
      this.state.context = [oldContext[0]];
      try {
        return cb();
      } finally {
        this.state.context = oldContext;
      }
    } else
      return cb();
  }
  flowParseTypeParameterInstantiationInExpression() {
    if (this.reScan_lt() === 43)
      return this.flowParseTypeParameterInstantiation();
  }
  flowParseTypeParameterInstantiation() {
    let node = this.startNode(), oldInType = this.state.inType;
    return this.state.inType = !0, node.params = [], this.flowInTopLevelContext(() => {
      this.expect(43);
      let oldNoAnonFunctionType = this.state.noAnonFunctionType;
      for (this.state.noAnonFunctionType = !1; !this.match(44); )
        node.params.push(this.flowParseType()), this.match(44) || this.expect(8);
      this.state.noAnonFunctionType = oldNoAnonFunctionType;
    }), this.state.inType = oldInType, !this.state.inType && this.curContext() === types.brace && this.reScan_lt_gt(), this.expect(44), this.finishNode(node, "TypeParameterInstantiation");
  }
  flowParseTypeParameterInstantiationCallOrNew() {
    if (this.reScan_lt() !== 43) return null;
    let node = this.startNode(), oldInType = this.state.inType;
    for (node.params = [], this.state.inType = !0, this.expect(43); !this.match(44); )
      node.params.push(this.flowParseTypeOrImplicitInstantiation()), this.match(44) || this.expect(8);
    return this.expect(44), this.state.inType = oldInType, this.finishNode(node, "TypeParameterInstantiation");
  }
  flowParseInterfaceType() {
    let node = this.startNode();
    if (this.expectContextual(128), node.extends = [], this.eat(77))
      do
        node.extends.push(this.flowParseInterfaceExtends());
      while (this.eat(8));
    return node.body = this.flowParseObjectType({
      allowStatic: !1,
      allowExact: !1,
      allowSpread: !1,
      allowProto: !1,
      allowInexact: !1
    }), this.finishNode(node, "InterfaceTypeAnnotation");
  }
  flowParseObjectPropertyKey() {
    return this.match(134) || this.match(133) ? super.parseExprAtom() : this.parseIdentifier(!0);
  }
  flowParseObjectTypeIndexer(node, isStatic, variance) {
    return node.static = isStatic, this.lookahead().type === 10 ? (node.id = this.parseIdentifier(!0), node.key = this.flowParseTypeInitialiser()) : (node.id = null, node.key = this.flowParseType()), this.expect(1), node.value = this.flowParseTypeInitialiser(), node.variance = variance, this.finishNode(node, "ObjectTypeIndexer");
  }
  flowParseObjectTypeInternalSlot(node, isStatic) {
    return node.static = isStatic, node.id = this.parseIdentifier(!0), this.expect(1), this.expect(1), this.match(43) || this.match(6) ? (node.method = !0, node.optional = !1, node.value = this.flowParseObjectTypeMethodish(this.startNodeAtNode(node))) : (node.method = !1, this.eat(13) && (node.optional = !0), node.value = this.flowParseTypeInitialiser()), this.finishNode(node, "ObjectTypeInternalSlot");
  }
  flowParseObjectTypeMethodish(node) {
    for (node.params = [], node.rest = null, node.typeParameters = null, node.this = null, this.match(43) && (node.typeParameters = this.flowParseTypeParameterDeclaration()), this.expect(6), this.match(74) && (node.this = this.flowParseFunctionTypeParam(!0), node.this.name = null, this.match(7) || this.expect(8)); !this.match(7) && !this.match(17); )
      node.params.push(this.flowParseFunctionTypeParam(!1)), this.match(7) || this.expect(8);
    return this.eat(17) && (node.rest = this.flowParseFunctionTypeParam(!1)), this.expect(7), node.returnType = this.flowParseTypeInitialiser(), this.finishNode(node, "FunctionTypeAnnotation");
  }
  flowParseObjectTypeCallProperty(node, isStatic) {
    let valueNode = this.startNode();
    return node.static = isStatic, node.value = this.flowParseObjectTypeMethodish(valueNode), this.finishNode(node, "ObjectTypeCallProperty");
  }
  flowParseObjectType({
    allowStatic,
    allowExact,
    allowSpread,
    allowProto,
    allowInexact
  }) {
    let oldInType = this.state.inType;
    this.state.inType = !0;
    let nodeStart = this.startNode();
    nodeStart.callProperties = [], nodeStart.properties = [], nodeStart.indexers = [], nodeStart.internalSlots = [];
    let endDelim, exact, inexact = !1;
    for (allowExact && this.match(3) ? (this.expect(3), endDelim = 5, exact = !0) : (this.expect(2), endDelim = 4, exact = !1), nodeStart.exact = exact; !this.match(endDelim); ) {
      let isStatic = !1, protoStartLoc = null, inexactStartLoc = null, node = this.startNode();
      if (allowProto && this.isContextual(117)) {
        let lookahead = this.lookahead();
        lookahead.type !== 10 && lookahead.type !== 13 && (this.next(), protoStartLoc = this.state.startLoc, allowStatic = !1);
      }
      if (allowStatic && this.isContextual(103)) {
        let lookahead = this.lookahead();
        lookahead.type !== 10 && lookahead.type !== 13 && (this.next(), isStatic = !0);
      }
      let variance = this.flowParseVariance();
      if (this.eat(0))
        protoStartLoc != null && this.unexpected(protoStartLoc), this.eat(0) ? (variance && this.unexpected(variance.start), nodeStart.internalSlots.push(this.flowParseObjectTypeInternalSlot(node, isStatic))) : nodeStart.indexers.push(this.flowParseObjectTypeIndexer(node, isStatic, variance));
      else if (this.match(6) || this.match(43))
        protoStartLoc != null && this.unexpected(protoStartLoc), variance && this.unexpected(variance.start), nodeStart.callProperties.push(this.flowParseObjectTypeCallProperty(node, isStatic));
      else {
        let kind = "init";
        if (this.isContextual(96) || this.isContextual(101)) {
          let lookahead = this.lookahead();
          tokenIsLiteralPropertyName(lookahead.type) && (kind = this.state.value, this.next());
        }
        let propOrInexact = this.flowParseObjectTypeProperty(node, isStatic, protoStartLoc, variance, kind, allowSpread, allowInexact ?? !exact);
        propOrInexact === null ? (inexact = !0, inexactStartLoc = this.state.lastTokStartLoc) : nodeStart.properties.push(propOrInexact);
      }
      this.flowObjectTypeSemicolon(), inexactStartLoc && !this.match(4) && !this.match(5) && this.raise(FlowErrors.UnexpectedExplicitInexactInObject, inexactStartLoc);
    }
    this.expect(endDelim), allowSpread && (nodeStart.inexact = inexact);
    let out = this.finishNode(nodeStart, "ObjectTypeAnnotation");
    return this.state.inType = oldInType, out;
  }
  flowParseObjectTypeProperty(node, isStatic, protoStartLoc, variance, kind, allowSpread, allowInexact) {
    if (this.eat(17))
      return this.match(8) || this.match(9) || this.match(4) || this.match(5) ? (allowSpread ? allowInexact || this.raise(FlowErrors.InexactInsideExact, this.state.lastTokStartLoc) : this.raise(FlowErrors.InexactInsideNonObject, this.state.lastTokStartLoc), variance && this.raise(FlowErrors.InexactVariance, variance), null) : (allowSpread || this.raise(FlowErrors.UnexpectedSpreadType, this.state.lastTokStartLoc), protoStartLoc != null && this.unexpected(protoStartLoc), variance && this.raise(FlowErrors.SpreadVariance, variance), node.argument = this.flowParseType(), this.finishNode(node, "ObjectTypeSpreadProperty"));
    {
      node.key = this.flowParseObjectPropertyKey(), node.static = isStatic, node.proto = protoStartLoc != null, node.kind = kind;
      let optional = !1;
      return this.match(43) || this.match(6) ? (node.method = !0, protoStartLoc != null && this.unexpected(protoStartLoc), variance && this.unexpected(variance.start), node.value = this.flowParseObjectTypeMethodish(this.startNodeAtNode(node)), kind === "get" || kind === "set" ? this.flowCheckGetterSetterParams(node) : !isStatic && !allowSpread && node.key.name === "constructor" && node.value.this && this.raise(FlowErrors.ThisParamBannedInConstructor, node.value.this)) : (kind !== "init" && this.unexpected(), node.method = !1, this.eat(13) && (optional = !0), node.value = this.flowParseTypeInitialiser(), node.variance = variance), node.optional = optional, this.finishNode(node, "ObjectTypeProperty");
    }
  }
  flowCheckGetterSetterParams(property) {
    let paramCount = property.kind === "get" ? 0 : 1, value = property.value, length = value.params.length + (value.rest ? 1 : 0);
    value.this && this.raise(property.kind === "get" ? FlowErrors.GetterMayNotHaveThisParam : FlowErrors.SetterMayNotHaveThisParam, value.this), length !== paramCount && this.raise(property.kind === "get" ? Errors.BadGetterArity : Errors.BadSetterArity, property), property.kind === "set" && value.rest && this.raise(Errors.BadSetterRestParameter, property);
  }
  flowObjectTypeSemicolon() {
    !this.eat(9) && !this.eat(8) && !this.match(4) && !this.match(5) && this.unexpected();
  }
  flowParseQualifiedTypeIdentifier(startLoc, id) {
    startLoc ??= this.state.startLoc;
    let node = id || this.flowParseRestrictedIdentifier(!0);
    for (; this.eat(12); ) {
      let node2 = this.startNodeAt(startLoc);
      node2.qualification = node, node2.id = this.flowParseRestrictedIdentifier(!0), node = this.finishNode(node2, "QualifiedTypeIdentifier");
    }
    return node;
  }
  flowParseGenericType(startLoc, id) {
    let node = this.startNodeAt(startLoc);
    return node.typeParameters = null, node.id = this.flowParseQualifiedTypeIdentifier(startLoc, id), this.match(43) && (node.typeParameters = this.flowParseTypeParameterInstantiation()), this.finishNode(node, "GenericTypeAnnotation");
  }
  flowParseTypeofType() {
    let node = this.startNode();
    return this.expect(83), node.argument = this.flowParsePrimaryType(), this.finishNode(node, "TypeofTypeAnnotation");
  }
  flowParseTupleType() {
    let node = this.startNode();
    for (node.types = [], this.expect(0); this.state.pos < this.length && !this.match(1) && (node.types.push(this.flowParseType()), !this.match(1)); )
      this.expect(8);
    return this.expect(1), this.finishNode(node, "TupleTypeAnnotation");
  }
  flowParseFunctionTypeParam(first) {
    let name = null, optional = !1, typeAnnotation, node = this.startNode(), lh = this.lookahead(), isThis = this.state.type === 74;
    return lh.type === 10 || lh.type === 13 ? (isThis && !first && this.raise(FlowErrors.ThisParamMustBeFirst, node), name = this.parseIdentifier(isThis), this.eat(13) && (optional = !0, isThis && this.raise(FlowErrors.ThisParamMayNotBeOptional, node)), typeAnnotation = this.flowParseTypeInitialiser()) : typeAnnotation = this.flowParseType(), node.name = name, node.optional = optional, node.typeAnnotation = typeAnnotation, this.finishNode(node, "FunctionTypeParam");
  }
  reinterpretTypeAsFunctionTypeParam(type) {
    let node = this.startNodeAtNode(type);
    return node.name = null, node.optional = !1, node.typeAnnotation = type, this.finishNode(node, "FunctionTypeParam");
  }
  flowParseFunctionTypeParams(params = []) {
    let rest = null, _this = null;
    for (this.match(74) && (_this = this.flowParseFunctionTypeParam(!0), _this.name = null, this.match(7) || this.expect(8)); !this.match(7) && !this.match(17); )
      params.push(this.flowParseFunctionTypeParam(!1)), this.match(7) || this.expect(8);
    return this.eat(17) && (rest = this.flowParseFunctionTypeParam(!1)), {
      params,
      rest,
      _this
    };
  }
  flowIdentToTypeAnnotation(startLoc, node, id) {
    switch (id.name) {
      case "any":
        return this.finishNode(node, "AnyTypeAnnotation");
      case "bool":
      case "boolean":
        return this.finishNode(node, "BooleanTypeAnnotation");
      case "mixed":
        return this.finishNode(node, "MixedTypeAnnotation");
      case "empty":
        return this.finishNode(node, "EmptyTypeAnnotation");
      case "number":
        return this.finishNode(node, "NumberTypeAnnotation");
      case "string":
        return this.finishNode(node, "StringTypeAnnotation");
      case "symbol":
        return this.finishNode(node, "SymbolTypeAnnotation");
      default:
        return this.checkNotUnderscore(id.name), this.flowParseGenericType(startLoc, id);
    }
  }
  flowParsePrimaryType() {
    let startLoc = this.state.startLoc, node = this.startNode(), tmp, type, isGroupedType = !1, oldNoAnonFunctionType = this.state.noAnonFunctionType;
    switch (this.state.type) {
      case 2:
        return this.flowParseObjectType({
          allowStatic: !1,
          allowExact: !1,
          allowSpread: !0,
          allowProto: !1,
          allowInexact: !0
        });
      case 3:
        return this.flowParseObjectType({
          allowStatic: !1,
          allowExact: !0,
          allowSpread: !0,
          allowProto: !1,
          allowInexact: !1
        });
      case 0:
        return this.state.noAnonFunctionType = !1, type = this.flowParseTupleType(), this.state.noAnonFunctionType = oldNoAnonFunctionType, type;
      case 43: {
        let node2 = this.startNode();
        return node2.typeParameters = this.flowParseTypeParameterDeclaration(), this.expect(6), tmp = this.flowParseFunctionTypeParams(), node2.params = tmp.params, node2.rest = tmp.rest, node2.this = tmp._this, this.expect(7), this.expect(15), node2.returnType = this.flowParseType(), this.finishNode(node2, "FunctionTypeAnnotation");
      }
      case 6: {
        let node2 = this.startNode();
        if (this.next(), !this.match(7) && !this.match(17))
          if (tokenIsIdentifier(this.state.type) || this.match(74)) {
            let token = this.lookahead().type;
            isGroupedType = token !== 13 && token !== 10;
          } else
            isGroupedType = !0;
        if (isGroupedType) {
          if (this.state.noAnonFunctionType = !1, type = this.flowParseType(), this.state.noAnonFunctionType = oldNoAnonFunctionType, this.state.noAnonFunctionType || !(this.match(8) || this.match(7) && this.lookahead().type === 15))
            return this.expect(7), type;
          this.eat(8);
        }
        return type ? tmp = this.flowParseFunctionTypeParams([this.reinterpretTypeAsFunctionTypeParam(type)]) : tmp = this.flowParseFunctionTypeParams(), node2.params = tmp.params, node2.rest = tmp.rest, node2.this = tmp._this, this.expect(7), this.expect(15), node2.returnType = this.flowParseType(), node2.typeParameters = null, this.finishNode(node2, "FunctionTypeAnnotation");
      }
      case 133:
        return this.parseLiteral(this.state.value, "StringLiteralTypeAnnotation");
      case 81:
      case 82:
        return node.value = this.match(81), this.next(), this.finishNode(node, "BooleanLiteralTypeAnnotation");
      case 49:
        if (this.state.value === "-") {
          if (this.next(), this.match(134))
            return this.parseLiteralAtNode(-this.state.value, "NumberLiteralTypeAnnotation", node);
          if (this.match(135))
            return this.parseLiteralAtNode(-this.state.value, "BigIntLiteralTypeAnnotation", node);
          throw this.raise(FlowErrors.UnexpectedSubtractionOperand, this.state.startLoc);
        }
        throw this.unexpected();
      case 134:
        return this.parseLiteral(this.state.value, "NumberLiteralTypeAnnotation");
      case 135:
        return this.parseLiteral(this.state.value, "BigIntLiteralTypeAnnotation");
      case 84:
        return this.next(), this.finishNode(node, "VoidTypeAnnotation");
      case 80:
        return this.next(), this.finishNode(node, "NullLiteralTypeAnnotation");
      case 74:
        return this.next(), this.finishNode(node, "ThisTypeAnnotation");
      case 51:
        return this.next(), this.finishNode(node, "ExistsTypeAnnotation");
      case 83:
        return this.flowParseTypeofType();
      default:
        if (tokenIsKeyword(this.state.type)) {
          let label = tokenLabelName(this.state.type);
          return this.next(), super.createIdentifier(node, label);
        } else if (tokenIsIdentifier(this.state.type))
          return this.isContextual(128) ? this.flowParseInterfaceType() : this.flowIdentToTypeAnnotation(startLoc, node, this.parseIdentifier());
    }
    throw this.unexpected();
  }
  flowParsePostfixType() {
    let startLoc = this.state.startLoc, type = this.flowParsePrimaryType(), seenOptionalIndexedAccess = !1;
    for (; (this.match(0) || this.match(14)) && !this.canInsertSemicolon(); ) {
      let node = this.startNodeAt(startLoc), optional = this.eat(14);
      seenOptionalIndexedAccess = seenOptionalIndexedAccess || optional, this.expect(0), !optional && this.match(1) ? (node.elementType = type, this.next(), type = this.finishNode(node, "ArrayTypeAnnotation")) : (node.objectType = type, node.indexType = this.flowParseType(), this.expect(1), seenOptionalIndexedAccess ? (node.optional = optional, type = this.finishNode(node, "OptionalIndexedAccessType")) : type = this.finishNode(node, "IndexedAccessType"));
    }
    return type;
  }
  flowParsePrefixType() {
    let node = this.startNode();
    return this.eat(13) ? (node.typeAnnotation = this.flowParsePrefixType(), this.finishNode(node, "NullableTypeAnnotation")) : this.flowParsePostfixType();
  }
  flowParseAnonFunctionWithoutParens() {
    let param = this.flowParsePrefixType();
    if (!this.state.noAnonFunctionType && this.eat(15)) {
      let node = this.startNodeAtNode(param);
      return node.params = [this.reinterpretTypeAsFunctionTypeParam(param)], node.rest = null, node.this = null, node.returnType = this.flowParseType(), node.typeParameters = null, this.finishNode(node, "FunctionTypeAnnotation");
    }
    return param;
  }
  flowParseIntersectionType() {
    let node = this.startNode();
    this.eat(41);
    let type = this.flowParseAnonFunctionWithoutParens();
    for (node.types = [type]; this.eat(41); )
      node.types.push(this.flowParseAnonFunctionWithoutParens());
    return node.types.length === 1 ? type : this.finishNode(node, "IntersectionTypeAnnotation");
  }
  flowParseUnionType() {
    let node = this.startNode();
    this.eat(39);
    let type = this.flowParseIntersectionType();
    for (node.types = [type]; this.eat(39); )
      node.types.push(this.flowParseIntersectionType());
    return node.types.length === 1 ? type : this.finishNode(node, "UnionTypeAnnotation");
  }
  flowParseType() {
    let oldInType = this.state.inType;
    this.state.inType = !0;
    let type = this.flowParseUnionType();
    return this.state.inType = oldInType, type;
  }
  flowParseTypeOrImplicitInstantiation() {
    if (this.state.type === 131 && this.state.value === "_") {
      let startLoc = this.state.startLoc, node = this.parseIdentifier();
      return this.flowParseGenericType(startLoc, node);
    } else
      return this.flowParseType();
  }
  flowParseTypeAnnotation() {
    let node = this.startNode();
    return node.typeAnnotation = this.flowParseTypeInitialiser(), this.finishNode(node, "TypeAnnotation");
  }
  flowParseTypeAnnotatableIdentifier() {
    let node = this.startNode(), name = this.parseIdentifierName();
    return this.match(10) && (node.typeAnnotation = this.flowParseTypeAnnotation()), this.createIdentifier(node, name);
  }
  typeCastToParameter(node) {
    return node.expression.typeAnnotation = node.typeAnnotation, this.resetEndLocationFromNode(node.expression, node.typeAnnotation), node.expression;
  }
  flowParseVariance() {
    let variance = null;
    return this.match(49) ? (variance = this.startNode(), this.state.value === "+" ? variance.kind = "plus" : variance.kind = "minus", this.next(), this.finishNode(variance, "Variance")) : variance;
  }
  parseFunctionBody(node, allowExpressionBody, isMethod = !1) {
    if (allowExpressionBody) {
      this.forwardNoArrowParamsConversionAt(node, () => super.parseFunctionBody(node, !0, isMethod));
      return;
    }
    super.parseFunctionBody(node, !1, isMethod);
  }
  parseFunctionBodyAndFinish(node, type, isMethod = !1) {
    if (this.match(10)) {
      let typeNode = this.startNode();
      type === "FunctionDeclaration" || type === "FunctionExpression" || type === "ArrowFunctionExpression" ? [typeNode.typeAnnotation, node.predicate] = this.flowParseTypeAndPredicateInitialiser(!0) : typeNode.typeAnnotation = this.flowParseTypeInitialiser(), node.returnType = typeNode.typeAnnotation ? this.finishNode(typeNode, "TypeAnnotation") : null;
    }
    return super.parseFunctionBodyAndFinish(node, type, isMethod);
  }
  parseStatementLike(flags) {
    if (this.state.strict && this.isContextual(128)) {
      let lookahead = this.lookahead();
      if (tokenIsKeywordOrIdentifier(lookahead.type)) {
        let node = this.startNode();
        return this.next(), this.flowParseInterface(node);
      }
    } else if (this.isContextual(125)) {
      let node = this.startNode();
      return this.next(), this.flowParseEnumDeclaration(node);
    }
    let stmt = super.parseStatementLike(flags);
    return this.flowPragma === void 0 && !this.isValidDirective(stmt) && (this.flowPragma = null), stmt;
  }
  parseExpressionStatement(node, expr, flags) {
    if (expr.type === "Identifier") {
      if (expr.name === "declare") {
        if (this.match(76) || tokenIsIdentifier(this.state.type) || this.match(64) || this.match(70) || this.match(78))
          return this.flowParseDeclare(node);
      } else if (tokenIsIdentifier(this.state.type)) {
        if (expr.name === "interface")
          return this.flowParseInterface(node);
        if (expr.name === "type")
          return this.flowParseTypeAlias(node);
        if (expr.name === "opaque")
          return this.flowParseOpaqueType(node, !1);
      }
    }
    return super.parseExpressionStatement(node, expr, flags);
  }
  shouldParseExportDeclaration() {
    let {
      type
    } = this.state;
    return type === 125 || tokenIsFlowInterfaceOrTypeOrOpaque(type) ? !this.state.containsEsc : super.shouldParseExportDeclaration();
  }
  isExportDefaultSpecifier() {
    let {
      type
    } = this.state;
    return type === 125 || tokenIsFlowInterfaceOrTypeOrOpaque(type) ? this.state.containsEsc : super.isExportDefaultSpecifier();
  }
  parseExportDefaultExpression() {
    if (this.isContextual(125)) {
      let node = this.startNode();
      return this.next(), this.flowParseEnumDeclaration(node);
    }
    return super.parseExportDefaultExpression();
  }
  parseConditional(expr, startLoc, refExpressionErrors) {
    if (!this.match(13)) return expr;
    if (refExpressionErrors != null) {
      let nextCh = this.lookaheadCharCode();
      if (nextCh === 44 || nextCh === 61 || nextCh === 58 || nextCh === 41)
        return this.setOptionalParametersError(refExpressionErrors), expr;
    }
    this.expect(13);
    let state = this.state.clone(), node = this.startNodeAt(startLoc), {
      consequent,
      failed
    } = this.tryParseConditionalConsequent(), result = this.getArrowLikeExpressions(consequent), valid = result[0], invalid = result[1];
    if (failed || invalid.length > 0) {
      if (invalid.length > 0) {
        this.state = state;
        for (let i = 0; i < invalid.length; i++)
          this.noArrowAt.add(this.offsetToSourcePos(invalid[i].start));
        ({
          consequent,
          failed
        } = this.tryParseConditionalConsequent()), [valid] = this.getArrowLikeExpressions(consequent);
      }
      failed && valid.length > 1 && this.raise(FlowErrors.AmbiguousConditionalArrow, state.startLoc), failed && valid.length === 1 && (this.state = state, this.noArrowAt.add(this.offsetToSourcePos(valid[0].start)), {
        consequent
      } = this.tryParseConditionalConsequent());
    }
    return this.getArrowLikeExpressions(consequent, !0), this.expect(10), node.test = expr, node.consequent = consequent, node.alternate = this.forwardNoArrowParamsConversionAt(node, () => this.parseMaybeAssign()), this.finishNode(node, "ConditionalExpression");
  }
  tryParseConditionalConsequent() {
    this.state.noArrowParamsConversionAt.push(this.state.start);
    let consequent = this.parseMaybeAssignAllowIn(), failed = !this.match(10);
    return this.state.noArrowParamsConversionAt.pop(), {
      consequent,
      failed
    };
  }
  getArrowLikeExpressions(node, disallowInvalid) {
    let stack = [node], arrows = [];
    for (; stack.length !== 0; ) {
      let node2 = stack.pop();
      node2.type === "ArrowFunctionExpression" ? (node2.typeParameters || !node2.returnType ? this.finishArrowValidation(node2) : arrows.push(node2), node2.body.type !== "BlockStatement" && stack.push(node2.body)) : node2.type === "ConditionalExpression" && (stack.push(node2.consequent), stack.push(node2.alternate));
    }
    return disallowInvalid ? (arrows.forEach((node2) => this.finishArrowValidation(node2)), [arrows, []]) : partition(arrows, (node2) => node2.params.every((param) => this.isAssignable(param, !0)));
  }
  finishArrowValidation(node) {
    this.toAssignableList(node.params, node.extra?.trailingCommaLoc, !1), this.scope.enter(518), super.checkParams(node, !1, !0), this.scope.exit();
  }
  forwardNoArrowParamsConversionAt(node, parse2) {
    let result;
    return this.state.noArrowParamsConversionAt.includes(this.offsetToSourcePos(node.start)) ? (this.state.noArrowParamsConversionAt.push(this.state.start), result = parse2(), this.state.noArrowParamsConversionAt.pop()) : result = parse2(), result;
  }
  parseParenItem(node, startLoc) {
    let newNode = super.parseParenItem(node, startLoc);
    if (this.eat(13) && (newNode.optional = !0, this.resetEndLocation(node)), this.match(10)) {
      let typeCastNode = this.startNodeAt(startLoc);
      return typeCastNode.expression = newNode, typeCastNode.typeAnnotation = this.flowParseTypeAnnotation(), this.finishNode(typeCastNode, "TypeCastExpression");
    }
    return newNode;
  }
  assertModuleNodeAllowed(node) {
    node.type === "ImportDeclaration" && (node.importKind === "type" || node.importKind === "typeof") || node.type === "ExportNamedDeclaration" && node.exportKind === "type" || node.type === "ExportAllDeclaration" && node.exportKind === "type" || super.assertModuleNodeAllowed(node);
  }
  parseExportDeclaration(node) {
    if (this.isContextual(129)) {
      node.exportKind = "type";
      let declarationNode = this.startNode();
      return this.next(), this.match(2) ? (node.specifiers = this.parseExportSpecifiers(!0), super.parseExportFrom(node), null) : this.flowParseTypeAlias(declarationNode);
    } else if (this.isContextual(130)) {
      node.exportKind = "type";
      let declarationNode = this.startNode();
      return this.next(), this.flowParseOpaqueType(declarationNode, !1);
    } else if (this.isContextual(128)) {
      node.exportKind = "type";
      let declarationNode = this.startNode();
      return this.next(), this.flowParseInterface(declarationNode);
    } else if (this.isContextual(125)) {
      node.exportKind = "value";
      let declarationNode = this.startNode();
      return this.next(), this.flowParseEnumDeclaration(declarationNode);
    } else
      return super.parseExportDeclaration(node);
  }
  eatExportStar(node) {
    return super.eatExportStar(node) ? !0 : this.isContextual(129) && this.lookahead().type === 51 ? (node.exportKind = "type", this.next(), this.next(), !0) : !1;
  }
  maybeParseExportNamespaceSpecifier(node) {
    let {
      startLoc
    } = this.state, hasNamespace = super.maybeParseExportNamespaceSpecifier(node);
    return hasNamespace && node.exportKind === "type" && this.unexpected(startLoc), hasNamespace;
  }
  maybeParseExportNamedSpecifiers(node) {
    if (!super.maybeParseExportNamedSpecifiers(node)) return !1;
    let specifier = node.specifiers[node.specifiers.length - 1];
    return node.exportKind === "type" && specifier?.type === "ExportNamespaceSpecifier" && this.unexpected(specifier.start), !0;
  }
  parseClassId(node, isStatement, optionalId) {
    if ((!isStatement || optionalId) && this.isContextual(112)) {
      node.id = null;
      return;
    }
    super.parseClassId(node, isStatement, optionalId), this.match(43) && (node.typeParameters = this.flowParseTypeParameterDeclaration());
  }
  parseClassMember(classBody, member, state) {
    let {
      startLoc
    } = this.state;
    if (this.isContextual(124)) {
      if (super.parseClassMemberFromModifier(classBody, member))
        return;
      member.declare = !0;
    }
    super.parseClassMember(classBody, member, state), member.declare && (member.type !== "ClassProperty" && member.type !== "ClassPrivateProperty" && member.type !== "PropertyDefinition" ? this.raise(FlowErrors.DeclareClassElement, startLoc) : member.value && this.raise(FlowErrors.DeclareClassFieldInitializer, member.value));
  }
  isIterator(word) {
    return word === "iterator" || word === "asyncIterator";
  }
  readIterator() {
    let word = super.readWord1(), fullWord = "@@" + word;
    (!this.isIterator(word) || !this.state.inType) && this.raise(Errors.InvalidIdentifier, this.state.curPosition(), {
      identifierName: fullWord
    }), this.finishToken(131, fullWord);
  }
  getTokenFromCode(code2) {
    let next = this.input.charCodeAt(this.state.pos + 1);
    code2 === 123 && next === 124 ? this.finishOp(3, 2) : this.state.inType && (code2 === 62 || code2 === 60) ? this.finishOp(code2 === 62 ? 44 : 43, 1) : this.state.inType && code2 === 63 ? next === 46 ? this.finishOp(14, 2) : this.finishOp(13, 1) : isIteratorStart(code2, next, this.input.charCodeAt(this.state.pos + 2)) ? (this.state.pos += 2, this.readIterator()) : super.getTokenFromCode(code2);
  }
  isAssignable(node, isBinding) {
    return isBinding && (node.extra?.parenthesized || node.type === "ParenthesizedExpression") ? !1 : node.type === "TypeCastExpression" ? this.isAssignable(node.expression, isBinding) : super.isAssignable(node, isBinding);
  }
  toAssignable(node, isLHS = !1) {
    !isLHS && node.type === "AssignmentExpression" && node.left.type === "TypeCastExpression" && (node.left = this.typeCastToParameter(node.left)), super.toAssignable(node, isLHS);
  }
  toAssignableListItem(exprList, index, isLHS) {
    let node = exprList[index];
    node.type === "TypeCastExpression" && (node.extra?.parenthesized && this.raiseOnce(Errors.InvalidParenthesizedAssignment, node), exprList[index] = this.typeCastToParameter(node)), super.toAssignableListItem(exprList, index, isLHS);
  }
  toReferencedList(exprList, isParenthesizedExpr) {
    for (let i = 0; i < exprList.length; i++) {
      let expr = exprList[i];
      if (expr?.type === "TypeCastExpression" && !expr.extra?.parenthesized && (exprList.length > 1 || !isParenthesizedExpr))
        this.raise(FlowErrors.TypeCastInPattern, expr.typeAnnotation);
      else if (expr?.type === "AssignmentExpression" && !expr.extra?.parenthesized) {
        let left = expr.left;
        left.type === "TypeCastExpression" && !left.extra?.parenthesized && this.raise(FlowErrors.TypeCastInPattern, left.typeAnnotation);
      }
    }
    return exprList;
  }
  parseArrayLike(close, refExpressionErrors) {
    let node = super.parseArrayLike(close, refExpressionErrors);
    return node.type === "ArrayExpression" && this.toReferencedList(node.elements), node;
  }
  isValidLVal(type, disallowCallExpression, isParenthesized, binding) {
    return type === "TypeCastExpression" || super.isValidLVal(type, disallowCallExpression, isParenthesized, binding);
  }
  checkLVal(expression, ancestor, binding = 64, checkClashes, strictModeChanged = !1, hasParenthesizedAncestor = !1, disallowCallExpression = !1) {
    if (ancestor.type === "UpdateExpression" || ancestor.type === "AssignmentExpression" && ancestor.operator !== "=") {
      let inner = unwrapParenthesizedExpression(expression);
      if (inner.type === "TypeCastExpression" && (inner !== expression || inner.extra?.parenthesized)) {
        this.raise(Errors.InvalidLhs, inner, {
          ancestor
        });
        return;
      }
    }
    super.checkLVal(expression, ancestor, binding, checkClashes, strictModeChanged, hasParenthesizedAncestor, disallowCallExpression);
  }
  parseClassProperty(node) {
    return this.match(10) && (node.typeAnnotation = this.flowParseTypeAnnotation()), super.parseClassProperty(node);
  }
  parseClassPrivateProperty(node) {
    return this.match(10) && (node.typeAnnotation = this.flowParseTypeAnnotation()), super.parseClassPrivateProperty(node);
  }
  isClassMethod() {
    return this.match(43) || super.isClassMethod();
  }
  isClassProperty() {
    return this.match(10) || super.isClassProperty();
  }
  isNonstaticConstructor(method) {
    return !this.match(10) && super.isNonstaticConstructor(method);
  }
  pushClassMethod(classBody, method, isGenerator, isAsync, isConstructor, allowsDirectSuper) {
    if (method.variance && this.unexpected(method.variance.start), delete method.variance, this.match(43) && (method.typeParameters = this.flowParseTypeParameterDeclaration()), super.pushClassMethod(classBody, method, isGenerator, isAsync, isConstructor, allowsDirectSuper), method.params && isConstructor) {
      let params = method.params;
      params.length > 0 && this.isThisParam(params[0]) && this.raise(FlowErrors.ThisParamBannedInConstructor, method);
    } else if (method.type === "MethodDefinition" && isConstructor && method.value.params) {
      let params = method.value.params;
      params.length > 0 && this.isThisParam(params[0]) && this.raise(FlowErrors.ThisParamBannedInConstructor, method);
    }
  }
  pushClassPrivateMethod(classBody, method, isGenerator, isAsync) {
    method.variance && this.unexpected(method.variance.start), delete method.variance, this.match(43) && (method.typeParameters = this.flowParseTypeParameterDeclaration()), super.pushClassPrivateMethod(classBody, method, isGenerator, isAsync);
  }
  flowParseClassImplements() {
    let node = this.startNode();
    return node.id = this.flowParseRestrictedIdentifier(!0), this.match(43) ? node.typeParameters = this.flowParseTypeParameterInstantiation() : node.typeParameters = null, this.finishNode(node, "ClassImplements");
  }
  parseClassSuper(node) {
    if (super.parseClassSuper(node), node.superClass && (this.match(43) || this.match(47)) && (node.superTypeArguments = this.flowParseTypeParameterInstantiationInExpression()), this.eatContextual(112)) {
      let implemented = node.implements = [];
      do
        implemented.push(this.flowParseClassImplements());
      while (this.eat(8));
    }
  }
  checkGetterSetterParams(method) {
    super.checkGetterSetterParams(method);
    let params = this.getObjectOrClassMethodParams(method);
    if (params.length > 0) {
      let param = params[0];
      this.isThisParam(param) && method.kind === "get" ? this.raise(FlowErrors.GetterMayNotHaveThisParam, param) : this.isThisParam(param) && this.raise(FlowErrors.SetterMayNotHaveThisParam, param);
    }
  }
  parsePropertyNamePrefixOperator(node) {
    node.variance = this.flowParseVariance();
  }
  parseObjPropValue(prop, startLoc, isGenerator, isAsync, isPattern, isAccessor, refExpressionErrors) {
    prop.variance && this.unexpected(prop.variance.start), delete prop.variance;
    let typeParameters;
    this.match(43) && !isAccessor && (typeParameters = this.flowParseTypeParameterDeclaration(), this.match(6) || this.unexpected());
    let result = super.parseObjPropValue(prop, startLoc, isGenerator, isAsync, isPattern, isAccessor, refExpressionErrors);
    return typeParameters && ((result.value || result).typeParameters = typeParameters), result;
  }
  parseFunctionParamType(param) {
    return this.eat(13) && (param.type !== "Identifier" && this.raise(FlowErrors.PatternIsOptional, param), this.isThisParam(param) && this.raise(FlowErrors.ThisParamMayNotBeOptional, param), param.optional = !0), this.match(10) ? param.typeAnnotation = this.flowParseTypeAnnotation() : this.isThisParam(param) && this.raise(FlowErrors.ThisParamAnnotationRequired, param), this.match(25) && this.isThisParam(param) && this.raise(FlowErrors.ThisParamNoDefault, param), this.resetEndLocation(param), param;
  }
  parseMaybeDefault(startLoc, left) {
    let node = super.parseMaybeDefault(startLoc, left);
    return node.type === "AssignmentPattern" && node.typeAnnotation && node.right.start < node.typeAnnotation.start && this.raise(FlowErrors.TypeBeforeInitializer, node.typeAnnotation), node;
  }
  parseImportSpecifierLocal(node, specifier, type) {
    specifier.local = hasTypeImportKind(node) ? this.flowParseRestrictedIdentifier(!0, !0) : this.parseIdentifier(), node.specifiers.push(this.finishImportSpecifier(specifier, type));
  }
  isPotentialImportPhase(isExport) {
    if (super.isPotentialImportPhase(isExport)) return !0;
    if (this.isContextual(129)) {
      if (!isExport) return !0;
      let ch = this.lookaheadCharCode();
      return ch === 123 || ch === 42;
    }
    return !isExport && this.isContextual(83);
  }
  applyImportPhase(node, isExport, phase, loc) {
    if (super.applyImportPhase(node, isExport, phase, loc), isExport) {
      if (!phase && this.match(61))
        return;
      node.exportKind = phase === "type" ? phase : "value";
    } else
      phase === "type" && this.match(51) && this.unexpected(), node.importKind = phase === "type" || phase === "typeof" ? phase : "value";
  }
  parseNamedOrFilteredImportSpecifiers(node) {
    super.parseNamedOrFilteredImportSpecifiers(node);
    let specifier = node.specifiers[node.specifiers.length - 1];
    hasTypeImportKind(node) && specifier?.type === "ImportNamespaceSpecifier" && this.unexpected(specifier.start);
  }
  parseImportSpecifier(specifier, importedIsString, isInTypeOnlyImport, isMaybeTypeOnly) {
    let firstIdent = specifier.imported, specifierTypeKind = null;
    if (firstIdent.type === "Identifier" && (firstIdent.name === "type" ? specifierTypeKind = "type" : firstIdent.name === "typeof" && (specifierTypeKind = "typeof")), this.isContextual(90) && !this.isLookaheadContextual("as")) {
      let as_ident = this.parseIdentifier(!0);
      specifierTypeKind !== null && !tokenIsKeywordOrIdentifier(this.state.type) ? (specifier.imported = as_ident, specifier.importKind = specifierTypeKind, specifier.local = this.cloneIdentifier(as_ident)) : (specifier.imported = firstIdent, specifier.importKind = null, specifier.local = this.parseIdentifier());
    } else
      specifierTypeKind !== null && tokenIsKeywordOrIdentifier(this.state.type) ? (specifier.imported = this.parseIdentifier(!0), specifier.importKind = specifierTypeKind) : (specifier.imported = firstIdent, specifier.importKind = null), this.eatContextual(90) ? specifier.local = this.parseIdentifier() : specifier.local = this.cloneIdentifier(specifier.imported);
    return this.finishNode(specifier, "ImportSpecifier");
  }
  checkImportSpecifier(specifier, isInTypeOnlyImport) {
    let specifierIsTypeImport = hasTypeImportKind(specifier), isTypeImport = isInTypeOnlyImport || specifierIsTypeImport;
    if (isTypeImport) {
      isInTypeOnlyImport && specifierIsTypeImport && this.raise(FlowErrors.ImportTypeShorthandOnlyInPureImport, specifier);
      let {
        local
      } = specifier;
      this.checkReservedType(local.name, local.start, !0);
    }
    super.checkImportSpecifier(specifier, isInTypeOnlyImport, 8201, !isTypeImport);
  }
  parseBindingAtom() {
    return this.state.type === 74 ? this.parseIdentifier(!0) : super.parseBindingAtom();
  }
  parseFunctionParams(node, isConstructor) {
    let kind = node.kind;
    kind !== "get" && kind !== "set" && this.match(43) && (node.typeParameters = this.flowParseTypeParameterDeclaration()), super.parseFunctionParams(node, isConstructor);
  }
  parseVarId(decl, kind) {
    super.parseVarId(decl, kind), this.match(10) && (decl.id.typeAnnotation = this.flowParseTypeAnnotation(), this.resetEndLocation(decl.id));
  }
  parseAsyncArrowFromCallExpression(node, call) {
    if (this.match(10)) {
      let oldNoAnonFunctionType = this.state.noAnonFunctionType;
      this.state.noAnonFunctionType = !0, node.returnType = this.flowParseTypeAnnotation(), this.state.noAnonFunctionType = oldNoAnonFunctionType;
    }
    return super.parseAsyncArrowFromCallExpression(node, call);
  }
  parseAsyncArrowHead(startLoc) {
    return this.match(10) ? this.startNodeAt(startLoc) : super.parseAsyncArrowHead(startLoc);
  }
  parseMaybeAssign(refExpressionErrors, isParenItem) {
    let state = null, jsx2;
    if (this.hasPlugin("jsx") && (this.match(141) || this.match(43))) {
      if (state = this.state.clone(), jsx2 = this.tryParse(() => super.parseMaybeAssign(refExpressionErrors, isParenItem), state), !jsx2.error) return jsx2.node;
      let {
        context
      } = this.state, currentContext = context[context.length - 1];
      (currentContext === types.j_oTag || currentContext === types.j_expr) && context.pop();
    }
    if (jsx2?.error || this.match(43)) {
      state = state || this.state.clone();
      let typeParameters, arrow = this.tryParse((abort) => {
        typeParameters = this.flowParseTypeParameterDeclaration();
        let arrowExpression2 = this.forwardNoArrowParamsConversionAt(typeParameters, () => {
          let result = super.parseMaybeAssign(refExpressionErrors, isParenItem);
          return this.resetStartLocationFromNode(result, typeParameters), result;
        });
        arrowExpression2.extra?.parenthesized && abort();
        let expr = this.maybeUnwrapTypeCastExpression(arrowExpression2);
        return expr.type !== "ArrowFunctionExpression" && abort(), expr.typeParameters = typeParameters, this.resetStartLocationFromNode(expr, typeParameters), arrowExpression2;
      }, state), arrowExpression = null;
      if (arrow.node && this.maybeUnwrapTypeCastExpression(arrow.node).type === "ArrowFunctionExpression") {
        if (!arrow.error && !arrow.aborted)
          return arrow.node.async && this.raise(FlowErrors.UnexpectedTypeParameterBeforeAsyncArrowFunction, typeParameters), arrow.node;
        arrowExpression = arrow.node;
      }
      if (jsx2?.node)
        return this.state = jsx2.failState, jsx2.node;
      if (arrowExpression)
        return this.state = arrow.failState, arrowExpression;
      throw jsx2?.thrown ? jsx2.error : arrow.thrown ? arrow.error : this.raise(FlowErrors.UnexpectedTokenAfterTypeParameter, typeParameters);
    }
    return super.parseMaybeAssign(refExpressionErrors, isParenItem);
  }
  parseArrow(node) {
    if (this.match(10)) {
      let result = this.tryParse(() => {
        let oldNoAnonFunctionType = this.state.noAnonFunctionType;
        this.state.noAnonFunctionType = !0;
        let typeNode = this.startNode();
        return [typeNode.typeAnnotation, node.predicate] = this.flowParseTypeAndPredicateInitialiser(!0), this.state.noAnonFunctionType = oldNoAnonFunctionType, this.canInsertSemicolon() && this.unexpected(), this.match(15) || this.unexpected(), typeNode;
      });
      if (result.thrown) return null;
      result.error && (this.state = result.failState), node.returnType = result.node.typeAnnotation ? this.finishNode(result.node, "TypeAnnotation") : null;
    }
    return super.parseArrow(node);
  }
  shouldParseArrow(params) {
    return this.match(10) || super.shouldParseArrow(params);
  }
  setArrowFunctionParameters(node, params, trailingCommaLoc) {
    this.state.noArrowParamsConversionAt.includes(this.offsetToSourcePos(node.start)) ? node.params = params : super.setArrowFunctionParameters(node, params, trailingCommaLoc);
  }
  checkParams(node, allowDuplicates, isArrowFunction, strictModeChanged = !0) {
    if (!(isArrowFunction && this.state.noArrowParamsConversionAt.includes(this.offsetToSourcePos(node.start)))) {
      for (let i = 0; i < node.params.length; i++)
        this.isThisParam(node.params[i]) && i > 0 && this.raise(FlowErrors.ThisParamMustBeFirst, node.params[i]);
      super.checkParams(node, allowDuplicates, isArrowFunction, strictModeChanged);
    }
  }
  parseParenAndDistinguishExpression(canStartArrow) {
    return super.parseParenAndDistinguishExpression(canStartArrow && !this.noArrowAt.has(this.state.start));
  }
  parseSubscripts(base, startLoc, noCalls) {
    if (base.type === "Identifier" && base.name === "async" && this.noArrowAt.has(this.offsetToSourcePos(startLoc.index))) {
      this.next();
      let node = this.startNodeAt(startLoc);
      node.callee = base, node.arguments = super.parseCallExpressionArguments(), base = this.finishNode(node, "CallExpression");
    } else if (this.match(43) && this.atPossibleAsyncArrow(base)) {
      let state = this.state.clone(), arrow = this.tryParse((abort) => this.parseAsyncArrowWithTypeParameters(startLoc) || abort(), state);
      if (!arrow.error && !arrow.aborted) return arrow.node;
      let result = this.tryParse(() => super.parseSubscripts(base, startLoc, noCalls), state);
      if (result.node && !result.error) return result.node;
      if (arrow.node)
        return this.state = arrow.failState, arrow.node;
      if (result.node)
        return this.state = result.failState, result.node;
      throw arrow.error || result.error;
    }
    return super.parseSubscripts(base, startLoc, noCalls);
  }
  parseSubscript(base, startLoc, noCalls, subscriptState) {
    if (this.match(14) && this.isLookaheadToken_lt()) {
      if (subscriptState.optionalChainMember = !0, noCalls)
        return subscriptState.stop = !0, base;
      this.next();
      let node = this.startNodeAt(startLoc);
      return node.callee = base, node.typeArguments = this.flowParseTypeParameterInstantiationInExpression(), this.expect(6), node.arguments = this.parseCallExpressionArguments(), this.toReferencedList(node.arguments), node.optional = !0, this.finishCallExpression(node, !0);
    } else if (!noCalls && this.shouldParseTypes() && (this.match(43) || this.match(47))) {
      let node = this.startNodeAt(startLoc);
      node.callee = base;
      let result = this.tryParse(() => (node.typeArguments = this.flowParseTypeParameterInstantiationCallOrNew(), this.expect(6), node.arguments = super.parseCallExpressionArguments(), subscriptState.optionalChainMember && (node.optional = !1), this.finishCallExpression(node, subscriptState.optionalChainMember)));
      if (result.node)
        return result.error && (this.state = result.failState), this.toReferencedList(result.node.arguments), result.node;
    }
    return super.parseSubscript(base, startLoc, noCalls, subscriptState);
  }
  parseNewCallee(node) {
    super.parseNewCallee(node);
    let targs = null;
    this.shouldParseTypes() && this.match(43) && (targs = this.tryParse(() => this.flowParseTypeParameterInstantiationCallOrNew()).node), node.typeArguments = targs;
  }
  parseAsyncArrowWithTypeParameters(startLoc) {
    let node = this.startNodeAt(startLoc);
    if (this.parseFunctionParams(node, !1), !!this.parseArrow(node))
      return super.parseArrowExpression(node, void 0, !0);
  }
  readToken_mult_modulo(code2) {
    let next = this.input.charCodeAt(this.state.pos + 1);
    if (code2 === 42 && next === 47 && this.state.hasFlowComment) {
      this.state.hasFlowComment = !1, this.state.pos += 2, this.nextToken();
      return;
    }
    super.readToken_mult_modulo(code2);
  }
  readToken_pipe_amp(code2) {
    let next = this.input.charCodeAt(this.state.pos + 1);
    if (code2 === 124 && next === 125) {
      this.finishOp(5, 2);
      return;
    }
    super.readToken_pipe_amp(code2);
  }
  parseTopLevel(file, program) {
    let fileNode = super.parseTopLevel(file, program);
    return this.state.hasFlowComment && this.raise(FlowErrors.UnterminatedFlowComment, this.state.curPosition()), fileNode;
  }
  skipBlockComment() {
    if (this.hasPlugin("flowComments") && this.skipFlowComment()) {
      if (this.state.hasFlowComment)
        throw this.raise(FlowErrors.NestedFlowComment, this.state.startLoc);
      this.hasFlowCommentCompletion();
      let commentSkip = this.skipFlowComment();
      commentSkip && (this.state.pos += commentSkip, this.state.hasFlowComment = !0);
      return;
    }
    return super.skipBlockComment(this.state.hasFlowComment ? "*-/" : "*/");
  }
  skipFlowComment() {
    let {
      pos
    } = this.state, shiftToFirstNonWhiteSpace = 2;
    for (; [32, 9].includes(this.input.charCodeAt(pos + shiftToFirstNonWhiteSpace)); )
      shiftToFirstNonWhiteSpace++;
    let ch2 = this.input.charCodeAt(shiftToFirstNonWhiteSpace + pos), ch3 = this.input.charCodeAt(shiftToFirstNonWhiteSpace + pos + 1);
    return ch2 === 58 && ch3 === 58 ? shiftToFirstNonWhiteSpace + 2 : this.input.slice(shiftToFirstNonWhiteSpace + pos, shiftToFirstNonWhiteSpace + pos + 12) === "flow-include" ? shiftToFirstNonWhiteSpace + 12 : ch2 === 58 && ch3 !== 58 ? shiftToFirstNonWhiteSpace : !1;
  }
  hasFlowCommentCompletion() {
    if (this.input.indexOf("*/", this.state.pos) === -1)
      throw this.raise(Errors.UnterminatedComment, this.state.curPosition());
  }
  flowEnumErrorBooleanMemberNotInitialized(loc, names) {
    this.raise(FlowErrors.EnumBooleanMemberNotInitialized, loc, names);
  }
  flowEnumErrorInvalidMemberInitializer(loc, enumContext) {
    return this.raise(enumContext.explicitType ? enumContext.explicitType === "symbol" ? FlowErrors.EnumInvalidMemberInitializerSymbolType : FlowErrors.EnumInvalidMemberInitializerPrimaryType : FlowErrors.EnumInvalidMemberInitializerUnknownType, loc, enumContext);
  }
  flowEnumErrorNumberMemberNotInitialized(loc, details) {
    this.raise(FlowErrors.EnumNumberMemberNotInitialized, loc, details);
  }
  flowEnumErrorStringMemberInconsistentlyInitialized(node, details) {
    this.raise(FlowErrors.EnumStringMemberInconsistentlyInitialized, node, details);
  }
  flowEnumMemberInit() {
    let startLoc = this.state.startLoc, endOfInit = () => this.match(8) || this.match(4);
    switch (this.state.type) {
      case 134: {
        let literal = this.parseNumericLiteral(this.state.value);
        if (endOfInit())
          return {
            type: "number",
            loc: literal.start,
            value: literal
          };
        break;
      }
      case 133: {
        let literal = this.parseStringLiteral(this.state.value);
        if (endOfInit())
          return {
            type: "string",
            loc: literal.start,
            value: literal
          };
        break;
      }
      case 81:
      case 82: {
        let literal = this.parseBooleanLiteral(this.match(81));
        if (endOfInit())
          return {
            type: "boolean",
            loc: literal.start,
            value: literal
          };
      }
    }
    return {
      type: "invalid",
      loc: startLoc
    };
  }
  flowEnumMemberRaw() {
    let loc = this.state.startLoc, id = this.parseIdentifier(!0), init = this.eat(25) ? this.flowEnumMemberInit() : {
      type: "none",
      loc
    };
    return {
      id,
      init
    };
  }
  flowEnumCheckExplicitTypeMismatch(loc, context, expectedType) {
    let {
      explicitType
    } = context;
    explicitType !== null && explicitType !== expectedType && this.flowEnumErrorInvalidMemberInitializer(loc, context);
  }
  flowEnumMembers({
    enumName,
    explicitType
  }) {
    let seenNames = /* @__PURE__ */ new Set(), members = {
      booleanMembers: [],
      numberMembers: [],
      stringMembers: [],
      defaultedMembers: []
    }, hasUnknownMembers = !1;
    for (; !this.match(4); ) {
      if (this.eat(17)) {
        hasUnknownMembers = !0;
        break;
      }
      let memberNode = this.startNode(), {
        id,
        init
      } = this.flowEnumMemberRaw(), memberName = id.name;
      if (memberName === "")
        continue;
      /^[a-z]/.test(memberName) && this.raise(FlowErrors.EnumInvalidMemberName, id, {
        memberName,
        suggestion: memberName[0].toUpperCase() + memberName.slice(1),
        enumName
      }), seenNames.has(memberName) && this.raise(FlowErrors.EnumDuplicateMemberName, id, {
        memberName,
        enumName
      }), seenNames.add(memberName);
      let context = {
        enumName,
        explicitType,
        memberName
      };
      switch (memberNode.id = id, init.type) {
        case "boolean": {
          this.flowEnumCheckExplicitTypeMismatch(init.loc, context, "boolean"), memberNode.init = init.value, members.booleanMembers.push(this.finishNode(memberNode, "EnumBooleanMember"));
          break;
        }
        case "number": {
          this.flowEnumCheckExplicitTypeMismatch(init.loc, context, "number"), memberNode.init = init.value, members.numberMembers.push(this.finishNode(memberNode, "EnumNumberMember"));
          break;
        }
        case "string": {
          this.flowEnumCheckExplicitTypeMismatch(init.loc, context, "string"), memberNode.init = init.value, members.stringMembers.push(this.finishNode(memberNode, "EnumStringMember"));
          break;
        }
        case "invalid":
          throw this.flowEnumErrorInvalidMemberInitializer(init.loc, context);
        case "none":
          switch (explicitType) {
            case "boolean":
              this.flowEnumErrorBooleanMemberNotInitialized(init.loc, context);
              break;
            case "number":
              this.flowEnumErrorNumberMemberNotInitialized(init.loc, context);
              break;
            default:
              members.defaultedMembers.push(this.finishNode(memberNode, "EnumDefaultedMember"));
          }
      }
      this.match(4) || this.expect(8);
    }
    return {
      members,
      hasUnknownMembers
    };
  }
  flowEnumStringMembers(initializedMembers, defaultedMembers, {
    enumName
  }) {
    if (initializedMembers.length === 0)
      return defaultedMembers;
    if (defaultedMembers.length === 0)
      return initializedMembers;
    if (defaultedMembers.length > initializedMembers.length) {
      for (let member of initializedMembers)
        this.flowEnumErrorStringMemberInconsistentlyInitialized(member, {
          enumName
        });
      return defaultedMembers;
    } else {
      for (let member of defaultedMembers)
        this.flowEnumErrorStringMemberInconsistentlyInitialized(member, {
          enumName
        });
      return initializedMembers;
    }
  }
  flowEnumParseExplicitType({
    enumName
  }) {
    if (!this.eatContextual(99)) return null;
    if (!tokenIsIdentifier(this.state.type))
      throw this.raise(FlowErrors.EnumInvalidExplicitTypeUnknownSupplied, this.state.startLoc, {
        enumName
      });
    let {
      value
    } = this.state;
    return this.next(), value !== "boolean" && value !== "number" && value !== "string" && value !== "symbol" && this.raise(FlowErrors.EnumInvalidExplicitType, this.state.startLoc, {
      enumName,
      invalidEnumType: value
    }), value;
  }
  flowEnumBody(node, id) {
    let enumName = id.name, nameLoc = id.start, explicitType = this.flowEnumParseExplicitType({
      enumName
    });
    this.expect(2);
    let {
      members,
      hasUnknownMembers
    } = this.flowEnumMembers({
      enumName,
      explicitType
    });
    switch (node.hasUnknownMembers = hasUnknownMembers, explicitType) {
      case "boolean":
        return node.explicitType = !0, node.members = members.booleanMembers, this.expect(4), this.finishNode(node, "EnumBooleanBody");
      case "number":
        return node.explicitType = !0, node.members = members.numberMembers, this.expect(4), this.finishNode(node, "EnumNumberBody");
      case "string":
        return node.explicitType = !0, node.members = this.flowEnumStringMembers(members.stringMembers, members.defaultedMembers, {
          enumName
        }), this.expect(4), this.finishNode(node, "EnumStringBody");
      case "symbol":
        return node.members = members.defaultedMembers, this.expect(4), this.finishNode(node, "EnumSymbolBody");
      default: {
        let empty = () => (node.members = [], this.expect(4), this.finishNode(node, "EnumStringBody"));
        node.explicitType = !1;
        let boolsLen = members.booleanMembers.length, numsLen = members.numberMembers.length, strsLen = members.stringMembers.length, defaultedLen = members.defaultedMembers.length;
        if (!boolsLen && !numsLen && !strsLen && !defaultedLen)
          return empty();
        if (!boolsLen && !numsLen)
          return node.members = this.flowEnumStringMembers(members.stringMembers, members.defaultedMembers, {
            enumName
          }), this.expect(4), this.finishNode(node, "EnumStringBody");
        if (!numsLen && !strsLen && boolsLen >= defaultedLen) {
          for (let member of members.defaultedMembers)
            this.flowEnumErrorBooleanMemberNotInitialized(member.start, {
              enumName,
              memberName: member.id.name
            });
          return node.members = members.booleanMembers, this.expect(4), this.finishNode(node, "EnumBooleanBody");
        } else if (!boolsLen && !strsLen && numsLen >= defaultedLen) {
          for (let member of members.defaultedMembers)
            this.flowEnumErrorNumberMemberNotInitialized(member.start, {
              enumName,
              memberName: member.id.name
            });
          return node.members = members.numberMembers, this.expect(4), this.finishNode(node, "EnumNumberBody");
        } else
          return this.raise(FlowErrors.EnumInconsistentMemberValues, nameLoc, {
            enumName
          }), empty();
      }
    }
  }
  flowParseEnumDeclaration(node) {
    let id = this.parseIdentifier();
    return node.id = id, node.body = this.flowEnumBody(this.startNode(), id), this.finishNode(node, "EnumDeclaration");
  }
  jsxParseOpeningElementAfterName(node) {
    return this.shouldParseTypes() && (this.match(43) || this.match(47)) && (node.typeArguments = this.flowParseTypeParameterInstantiationInExpression()), super.jsxParseOpeningElementAfterName(node);
  }
  isLookaheadToken_lt() {
    let next = this.nextTokenStart();
    if (this.input.charCodeAt(next) === 60) {
      let afterNext = this.input.charCodeAt(next + 1);
      return afterNext !== 60 && afterNext !== 61;
    }
    return !1;
  }
  reScan_lt_gt() {
    let {
      type
    } = this.state;
    type === 43 ? (this.state.pos -= 1, this.readToken_lt()) : type === 44 && (this.state.pos -= 1, this.readToken_gt());
  }
  reScan_lt() {
    let {
      type
    } = this.state;
    return type === 47 ? (this.state.pos -= 2, this.finishOp(43, 1), 43) : type;
  }
  maybeUnwrapTypeCastExpression(node) {
    return node.type === "TypeCastExpression" ? node.expression : node;
  }
}, entities = {
  __proto__: null,
  quot: '"',
  amp: "&",
  apos: "'",
  lt: "<",
  gt: ">",
  nbsp: "\xA0",
  iexcl: "\xA1",
  cent: "\xA2",
  pound: "\xA3",
  curren: "\xA4",
  yen: "\xA5",
  brvbar: "\xA6",
  sect: "\xA7",
  uml: "\xA8",
  copy: "\xA9",
  ordf: "\xAA",
  laquo: "\xAB",
  not: "\xAC",
  shy: "\xAD",
  reg: "\xAE",
  macr: "\xAF",
  deg: "\xB0",
  plusmn: "\xB1",
  sup2: "\xB2",
  sup3: "\xB3",
  acute: "\xB4",
  micro: "\xB5",
  para: "\xB6",
  middot: "\xB7",
  cedil: "\xB8",
  sup1: "\xB9",
  ordm: "\xBA",
  raquo: "\xBB",
  frac14: "\xBC",
  frac12: "\xBD",
  frac34: "\xBE",
  iquest: "\xBF",
  Agrave: "\xC0",
  Aacute: "\xC1",
  Acirc: "\xC2",
  Atilde: "\xC3",
  Auml: "\xC4",
  Aring: "\xC5",
  AElig: "\xC6",
  Ccedil: "\xC7",
  Egrave: "\xC8",
  Eacute: "\xC9",
  Ecirc: "\xCA",
  Euml: "\xCB",
  Igrave: "\xCC",
  Iacute: "\xCD",
  Icirc: "\xCE",
  Iuml: "\xCF",
  ETH: "\xD0",
  Ntilde: "\xD1",
  Ograve: "\xD2",
  Oacute: "\xD3",
  Ocirc: "\xD4",
  Otilde: "\xD5",
  Ouml: "\xD6",
  times: "\xD7",
  Oslash: "\xD8",
  Ugrave: "\xD9",
  Uacute: "\xDA",
  Ucirc: "\xDB",
  Uuml: "\xDC",
  Yacute: "\xDD",
  THORN: "\xDE",
  szlig: "\xDF",
  agrave: "\xE0",
  aacute: "\xE1",
  acirc: "\xE2",
  atilde: "\xE3",
  auml: "\xE4",
  aring: "\xE5",
  aelig: "\xE6",
  ccedil: "\xE7",
  egrave: "\xE8",
  eacute: "\xE9",
  ecirc: "\xEA",
  euml: "\xEB",
  igrave: "\xEC",
  iacute: "\xED",
  icirc: "\xEE",
  iuml: "\xEF",
  eth: "\xF0",
  ntilde: "\xF1",
  ograve: "\xF2",
  oacute: "\xF3",
  ocirc: "\xF4",
  otilde: "\xF5",
  ouml: "\xF6",
  divide: "\xF7",
  oslash: "\xF8",
  ugrave: "\xF9",
  uacute: "\xFA",
  ucirc: "\xFB",
  uuml: "\xFC",
  yacute: "\xFD",
  thorn: "\xFE",
  yuml: "\xFF",
  OElig: "\u0152",
  oelig: "\u0153",
  Scaron: "\u0160",
  scaron: "\u0161",
  Yuml: "\u0178",
  fnof: "\u0192",
  circ: "\u02C6",
  tilde: "\u02DC",
  Alpha: "\u0391",
  Beta: "\u0392",
  Gamma: "\u0393",
  Delta: "\u0394",
  Epsilon: "\u0395",
  Zeta: "\u0396",
  Eta: "\u0397",
  Theta: "\u0398",
  Iota: "\u0399",
  Kappa: "\u039A",
  Lambda: "\u039B",
  Mu: "\u039C",
  Nu: "\u039D",
  Xi: "\u039E",
  Omicron: "\u039F",
  Pi: "\u03A0",
  Rho: "\u03A1",
  Sigma: "\u03A3",
  Tau: "\u03A4",
  Upsilon: "\u03A5",
  Phi: "\u03A6",
  Chi: "\u03A7",
  Psi: "\u03A8",
  Omega: "\u03A9",
  alpha: "\u03B1",
  beta: "\u03B2",
  gamma: "\u03B3",
  delta: "\u03B4",
  epsilon: "\u03B5",
  zeta: "\u03B6",
  eta: "\u03B7",
  theta: "\u03B8",
  iota: "\u03B9",
  kappa: "\u03BA",
  lambda: "\u03BB",
  mu: "\u03BC",
  nu: "\u03BD",
  xi: "\u03BE",
  omicron: "\u03BF",
  pi: "\u03C0",
  rho: "\u03C1",
  sigmaf: "\u03C2",
  sigma: "\u03C3",
  tau: "\u03C4",
  upsilon: "\u03C5",
  phi: "\u03C6",
  chi: "\u03C7",
  psi: "\u03C8",
  omega: "\u03C9",
  thetasym: "\u03D1",
  upsih: "\u03D2",
  piv: "\u03D6",
  ensp: "\u2002",
  emsp: "\u2003",
  thinsp: "\u2009",
  zwnj: "\u200C",
  zwj: "\u200D",
  lrm: "\u200E",
  rlm: "\u200F",
  ndash: "\u2013",
  mdash: "\u2014",
  lsquo: "\u2018",
  rsquo: "\u2019",
  sbquo: "\u201A",
  ldquo: "\u201C",
  rdquo: "\u201D",
  bdquo: "\u201E",
  dagger: "\u2020",
  Dagger: "\u2021",
  bull: "\u2022",
  hellip: "\u2026",
  permil: "\u2030",
  prime: "\u2032",
  Prime: "\u2033",
  lsaquo: "\u2039",
  rsaquo: "\u203A",
  oline: "\u203E",
  frasl: "\u2044",
  euro: "\u20AC",
  image: "\u2111",
  weierp: "\u2118",
  real: "\u211C",
  trade: "\u2122",
  alefsym: "\u2135",
  larr: "\u2190",
  uarr: "\u2191",
  rarr: "\u2192",
  darr: "\u2193",
  harr: "\u2194",
  crarr: "\u21B5",
  lArr: "\u21D0",
  uArr: "\u21D1",
  rArr: "\u21D2",
  dArr: "\u21D3",
  hArr: "\u21D4",
  forall: "\u2200",
  part: "\u2202",
  exist: "\u2203",
  empty: "\u2205",
  nabla: "\u2207",
  isin: "\u2208",
  notin: "\u2209",
  ni: "\u220B",
  prod: "\u220F",
  sum: "\u2211",
  minus: "\u2212",
  lowast: "\u2217",
  radic: "\u221A",
  prop: "\u221D",
  infin: "\u221E",
  ang: "\u2220",
  and: "\u2227",
  or: "\u2228",
  cap: "\u2229",
  cup: "\u222A",
  int: "\u222B",
  there4: "\u2234",
  sim: "\u223C",
  cong: "\u2245",
  asymp: "\u2248",
  ne: "\u2260",
  equiv: "\u2261",
  le: "\u2264",
  ge: "\u2265",
  sub: "\u2282",
  sup: "\u2283",
  nsub: "\u2284",
  sube: "\u2286",
  supe: "\u2287",
  oplus: "\u2295",
  otimes: "\u2297",
  perp: "\u22A5",
  sdot: "\u22C5",
  lceil: "\u2308",
  rceil: "\u2309",
  lfloor: "\u230A",
  rfloor: "\u230B",
  lang: "\u2329",
  rang: "\u232A",
  loz: "\u25CA",
  spades: "\u2660",
  clubs: "\u2663",
  hearts: "\u2665",
  diams: "\u2666"
}, JsxErrorTemplates = {
  AttributeIsEmpty: "JSX attributes must only be assigned a non-empty expression.",
  MissingClosingTagElement: ({
    openingTagName
  }) => `Expected corresponding JSX closing tag for <${openingTagName}>.`,
  MissingClosingTagFragment: "Expected corresponding JSX closing tag for <>.",
  UnexpectedSequenceExpression: "Sequence expressions cannot be directly nested inside JSX. Did you mean to wrap it in parentheses (...)?",
  UnexpectedToken: ({
    unexpected,
    HTMLEntity
  }) => `Unexpected token \`${unexpected}\`. Did you mean \`${HTMLEntity}\` or \`{'${unexpected}'}\`?`,
  UnsupportedJsxValue: "JSX value should be either an expression or a quoted JSX text.",
  UnterminatedJsxContent: "Unterminated JSX contents.",
  UnwrappedAdjacentJSXElements: "Adjacent JSX elements must be wrapped in an enclosing tag. Did you want a JSX fragment <>...</>?"
}, JsxErrors = ParseErrorEnum`jsx`(JsxErrorTemplates);
function isFragment(object) {
  return object ? object.type === "JSXOpeningFragment" || object.type === "JSXClosingFragment" : !1;
}
function getQualifiedJSXName(object) {
  if (object.type === "JSXIdentifier")
    return object.name;
  if (object.type === "JSXNamespacedName")
    return object.namespace.name + ":" + object.name.name;
  if (object.type === "JSXMemberExpression")
    return getQualifiedJSXName(object.object) + "." + getQualifiedJSXName(object.property);
  throw new Error("Node had unexpected type: " + object.type);
}
var jsx = (superClass) => class extends superClass {
  jsxReadToken() {
    let out = "", chunkStart = this.state.pos;
    for (; ; ) {
      if (this.state.pos >= this.length)
        throw this.raise(JsxErrors.UnterminatedJsxContent, this.state.startLoc);
      let ch = this.input.charCodeAt(this.state.pos);
      switch (ch) {
        case 60:
        case 123:
          if (this.state.pos === this.state.start) {
            ch === 60 && this.state.canStartJSXElement ? (++this.state.pos, this.finishToken(141)) : super.getTokenFromCode(ch);
            return;
          }
          out += this.input.slice(chunkStart, this.state.pos), this.finishToken(140, out);
          return;
        case 38:
          out += this.input.slice(chunkStart, this.state.pos), out += this.jsxReadEntity(), chunkStart = this.state.pos;
          break;
        case 62:
        case 125:
          this.raise(JsxErrors.UnexpectedToken, this.state.curPosition(), {
            unexpected: this.input[this.state.pos],
            HTMLEntity: ch === 125 ? "&rbrace;" : "&gt;"
          });
        default:
          isNewLine(ch) ? (out += this.input.slice(chunkStart, this.state.pos), out += this.jsxReadNewLine(!0), chunkStart = this.state.pos) : ++this.state.pos;
      }
    }
  }
  jsxReadNewLine(normalizeCRLF) {
    let ch = this.input.charCodeAt(this.state.pos), out;
    return ++this.state.pos, ch === 13 && this.input.charCodeAt(this.state.pos) === 10 ? (++this.state.pos, out = normalizeCRLF ? `
` : `\r
`) : out = String.fromCharCode(ch), ++this.state.curLine, this.state.lineStart = this.state.pos, out;
  }
  jsxReadString(quote) {
    let out = "", chunkStart = ++this.state.pos;
    for (; ; ) {
      if (this.state.pos >= this.length)
        throw this.raise(Errors.UnterminatedString, this.state.startLoc);
      let ch = this.input.charCodeAt(this.state.pos);
      if (ch === quote) break;
      ch === 38 ? (out += this.input.slice(chunkStart, this.state.pos), out += this.jsxReadEntity(), chunkStart = this.state.pos) : isNewLine(ch) ? (out += this.input.slice(chunkStart, this.state.pos), out += this.jsxReadNewLine(!1), chunkStart = this.state.pos) : ++this.state.pos;
    }
    out += this.input.slice(chunkStart, this.state.pos++), this.finishToken(133, out);
  }
  jsxReadEntity() {
    let startPos = ++this.state.pos;
    if (this.codePointAtPos(this.state.pos) === 35) {
      ++this.state.pos;
      let radix = 10;
      this.codePointAtPos(this.state.pos) === 120 && (radix = 16, ++this.state.pos);
      let codePoint = this.readInt(radix, void 0, !1, "bail");
      if (codePoint !== null && codePoint <= 1114111 && this.codePointAtPos(this.state.pos) === 59)
        return ++this.state.pos, String.fromCodePoint(codePoint);
    } else {
      let count = 0, semi = !1;
      for (; count++ < 10 && this.state.pos < this.length && !(semi = this.codePointAtPos(this.state.pos) === 59); )
        ++this.state.pos;
      if (semi) {
        let desc = this.input.slice(startPos, this.state.pos), entity = entities[desc];
        if (++this.state.pos, entity)
          return entity;
      }
    }
    return this.state.pos = startPos, "&";
  }
  jsxReadWord() {
    let ch, start = this.state.pos;
    do
      ch = this.input.charCodeAt(++this.state.pos);
    while (isIdentifierChar(ch) || ch === 45);
    this.finishToken(139, this.input.slice(start, this.state.pos));
  }
  jsxParseIdentifier() {
    let node = this.startNode();
    return this.match(139) ? node.name = this.state.value : tokenIsKeyword(this.state.type) ? node.name = tokenLabelName(this.state.type) : this.unexpected(), this.next(), this.finishNode(node, "JSXIdentifier");
  }
  jsxParseNamespacedName() {
    let startLoc = this.state.startLoc, name = this.jsxParseIdentifier();
    if (!this.eat(10)) return name;
    let node = this.startNodeAt(startLoc);
    return node.namespace = name, node.name = this.jsxParseIdentifier(), this.finishNode(node, "JSXNamespacedName");
  }
  jsxParseElementName() {
    let startLoc = this.state.startLoc, node = this.jsxParseNamespacedName();
    if (node.type === "JSXNamespacedName")
      return node;
    for (; this.eat(12); ) {
      let newNode = this.startNodeAt(startLoc);
      newNode.object = node, newNode.property = this.jsxParseIdentifier(), node = this.finishNode(newNode, "JSXMemberExpression");
    }
    return node;
  }
  jsxParseAttributeValue() {
    let node;
    switch (this.state.type) {
      case 2:
        return node = this.startNode(), this.setContext(types.brace), this.next(), node = this.jsxParseExpressionContainer(node, types.j_oTag), node.expression.type === "JSXEmptyExpression" && this.raise(JsxErrors.AttributeIsEmpty, node), node;
      case 141:
      case 133:
        return this.parseExprAtom();
      default:
        throw this.raise(JsxErrors.UnsupportedJsxValue, this.state.startLoc);
    }
  }
  jsxParseEmptyExpression() {
    let node = this.startNodeAt(this.state.lastTokEndLoc);
    return this.finishNodeAt(node, "JSXEmptyExpression", this.state.startLoc);
  }
  jsxParseSpreadChild(node) {
    return this.next(), node.expression = this.parseExpression(), this.setContext(types.j_expr), this.state.canStartJSXElement = !0, this.expect(4), this.finishNode(node, "JSXSpreadChild");
  }
  jsxParseExpressionContainer(node, previousContext) {
    if (this.match(4))
      node.expression = this.jsxParseEmptyExpression();
    else {
      let expression = this.parseExpression();
      expression.type === "SequenceExpression" && !expression.extra?.parenthesized && this.raise(JsxErrors.UnexpectedSequenceExpression, expression.expressions[1]), node.expression = expression;
    }
    return this.setContext(previousContext), this.state.canStartJSXElement = !0, this.expect(4), this.finishNode(node, "JSXExpressionContainer");
  }
  jsxParseAttribute() {
    if (this.match(2)) {
      let node2 = this.startNode();
      return this.setContext(types.brace), this.next(), this.expect(17), node2.argument = this.parseMaybeAssignAllowIn(), this.setContext(types.j_oTag), this.state.canStartJSXElement = !0, this.expect(4), this.finishNode(node2, "JSXSpreadAttribute");
    }
    let node = this.startNode();
    return node.name = this.jsxParseNamespacedName(), node.value = this.eat(25) ? this.jsxParseAttributeValue() : null, this.finishNode(node, "JSXAttribute");
  }
  jsxParseOpeningElementAt(startLoc) {
    if (this.eat(142)) {
      let node2 = this.startNodeAt(startLoc);
      return this.finishNode(node2, "JSXOpeningFragment");
    }
    let node = this.startNodeAt(startLoc);
    return node.name = this.jsxParseElementName(), this.jsxParseOpeningElementAfterName(node);
  }
  jsxParseOpeningElementAfterName(node) {
    let attributes = [];
    for (; !this.match(52) && !this.match(142); )
      attributes.push(this.jsxParseAttribute());
    return node.attributes = attributes, node.selfClosing = this.eat(52), this.expect(142), this.finishNode(node, "JSXOpeningElement");
  }
  jsxParseClosingElementAt(startLoc) {
    if (this.eat(142)) {
      let node2 = this.startNodeAt(startLoc);
      return this.finishNode(node2, "JSXClosingFragment");
    }
    let node = this.startNodeAt(startLoc);
    return node.name = this.jsxParseElementName(), this.expect(142), this.finishNode(node, "JSXClosingElement");
  }
  jsxParseElementAt(startLoc) {
    let node = this.startNodeAt(startLoc), children = [], openingElement = this.jsxParseOpeningElementAt(startLoc), closingElement = null;
    if (!openingElement.selfClosing) {
      contents: for (; ; )
        switch (this.state.type) {
          case 141:
            if (startLoc = this.state.startLoc, this.next(), this.eat(52)) {
              closingElement = this.jsxParseClosingElementAt(startLoc);
              break contents;
            }
            children.push(this.jsxParseElementAt(startLoc));
            break;
          case 140:
            children.push(this.parseLiteral(this.state.value, "JSXText"));
            break;
          case 2: {
            let node2 = this.startNode();
            this.setContext(types.brace), this.next(), this.match(17) ? children.push(this.jsxParseSpreadChild(node2)) : children.push(this.jsxParseExpressionContainer(node2, types.j_expr));
            break;
          }
          default:
            this.unexpected();
        }
      isFragment(openingElement) && !isFragment(closingElement) && closingElement !== null ? this.raise(JsxErrors.MissingClosingTagFragment, closingElement) : !isFragment(openingElement) && isFragment(closingElement) ? this.raise(JsxErrors.MissingClosingTagElement, closingElement, {
        openingTagName: getQualifiedJSXName(openingElement.name)
      }) : !isFragment(openingElement) && !isFragment(closingElement) && getQualifiedJSXName(closingElement.name) !== getQualifiedJSXName(openingElement.name) && this.raise(JsxErrors.MissingClosingTagElement, closingElement, {
        openingTagName: getQualifiedJSXName(openingElement.name)
      });
    }
    if (isFragment(openingElement) ? (node.openingFragment = openingElement, node.closingFragment = closingElement) : (node.openingElement = openingElement, node.closingElement = closingElement), node.children = children, this.match(43))
      throw this.raise(JsxErrors.UnwrappedAdjacentJSXElements, this.state.startLoc);
    return isFragment(openingElement) ? this.finishNode(node, "JSXFragment") : this.finishNode(node, "JSXElement");
  }
  jsxParseElement() {
    let startLoc = this.state.startLoc;
    return this.next(), this.jsxParseElementAt(startLoc);
  }
  setContext(newContext) {
    let {
      context
    } = this.state;
    context[context.length - 1] = newContext;
  }
  parseExprAtom(refExpressionErrors) {
    return this.match(141) ? this.jsxParseElement() : this.match(43) && this.input.charCodeAt(this.state.pos) !== 33 ? (this.replaceToken(141), this.jsxParseElement()) : super.parseExprAtom(refExpressionErrors);
  }
  skipSpace() {
    this.curContext().preserveSpace || super.skipSpace();
  }
  getTokenFromCode(code2) {
    let context = this.curContext();
    if (context === types.j_expr) {
      this.jsxReadToken();
      return;
    }
    if (context === types.j_oTag || context === types.j_cTag) {
      if (isIdentifierStart(code2)) {
        this.jsxReadWord();
        return;
      }
      if (code2 === 62) {
        ++this.state.pos, this.finishToken(142);
        return;
      }
      if ((code2 === 34 || code2 === 39) && context === types.j_oTag) {
        this.jsxReadString(code2);
        return;
      }
    }
    if (code2 === 60 && this.state.canStartJSXElement && this.input.charCodeAt(this.state.pos + 1) !== 33) {
      ++this.state.pos, this.finishToken(141);
      return;
    }
    super.getTokenFromCode(code2);
  }
  updateContext(prevType) {
    let {
      context,
      type
    } = this.state;
    if (type === 52 && prevType === 141)
      context.splice(-2, 2, types.j_cTag), this.state.canStartJSXElement = !1;
    else if (type === 141)
      context.push(types.j_oTag);
    else if (type === 142) {
      let out = context[context.length - 1];
      out === types.j_oTag && prevType === 52 || out === types.j_cTag ? (context.pop(), this.state.canStartJSXElement = context[context.length - 1] === types.j_expr) : (this.setContext(types.j_expr), this.state.canStartJSXElement = !0);
    } else
      this.state.canStartJSXElement = tokenComesBeforeExpression(type);
  }
}, TypeScriptScope = class extends Scope {
  tsNames = /* @__PURE__ */ new Map();
}, TypeScriptScopeHandler = class extends ScopeHandler {
  get inTSNamespace() {
    return (this.currentScope().flags & 2048) > 0;
  }
  currentScope() {
    let scope = super.currentScope();
    return scope.flags & 4096 ? this.scopeStack[this.scopeStack.length - 2] : scope;
  }
  createScope(flags) {
    return new TypeScriptScope(flags);
  }
  declareName(name, bindingType, loc) {
    if (bindingType & 4096) {
      let targetScope = super.currentScope(), importFlag = 32;
      targetScope.flags & 4096 && bindingType & 1024 && (targetScope = this.scopeStack[0], importFlag = 64);
      let type2 = targetScope.tsNames.get(name) || 0;
      type2 & importFlag && this.parser.raise(Errors.VarRedeclaration, loc, {
        identifierName: name
      }), targetScope.tsNames.set(name, type2 | importFlag), this.maybeExportDefined(targetScope, name);
      return;
    }
    let scope = this.currentScope(), type = scope.tsNames.get(name) || 0;
    if (bindingType & 1024) {
      this.maybeExportDefined(scope, name), scope.tsNames.set(name, type | 16);
      return;
    }
    super.declareName(name, bindingType, loc), bindingType & 2 && (bindingType & 1 || (this.checkRedeclarationInScope(scope, name, bindingType, loc), this.maybeExportDefined(scope, name)), type = type | 1), bindingType & 256 && (type = type | 2), bindingType & 512 && (type = type | 4), bindingType & 128 && (type = type | 8), type && scope.tsNames.set(name, type);
  }
  isRedeclaredInScope(scope, name, bindingType) {
    let type = scope.tsNames.get(name);
    if ((type & 2) > 0) {
      if (bindingType & 256) {
        let isConst = (bindingType & 512) > 0, wasConst = (type & 4) > 0;
        return isConst !== wasConst;
      }
      return !0;
    }
    return bindingType & 128 && (type & 8) > 0 ? scope.names.get(name) & 2 ? !!(bindingType & 1) : !1 : bindingType & 2 && (type & 1) > 0 ? !0 : super.isRedeclaredInScope(scope, name, bindingType);
  }
  checkLocalExport(id) {
    let {
      name
    } = id, len = this.scopeStack.length;
    for (let i = len - 1; i >= 0; i--) {
      let scope = this.scopeStack[i];
      if (scope.tsNames.has(name)) return;
      if (scope.flags & 7168) {
        (scope.deferredExports ??= []).push(id);
        return;
      }
    }
    super.checkLocalExport(id);
  }
}, ExpressionParser = class extends LValParser {
  checkProto(prop, sawProto, refExpressionErrors) {
    if (prop.type === "SpreadElement" || this.isObjectMethod(prop) || prop.computed || prop.shorthand)
      return sawProto;
    let key = prop.key;
    return (key.type === "Identifier" ? key.name : key.value) === "__proto__" ? (sawProto && (refExpressionErrors ? refExpressionErrors.doubleProtoLoc === null && (refExpressionErrors.doubleProtoLoc = this.getLoc(key.start)) : this.raise(Errors.DuplicateProto, key)), !0) : sawProto;
  }
  shouldExitDescending(expr) {
    return expr.type === "ArrowFunctionExpression" && !expr.extra?.parenthesized;
  }
  getExpression() {
    if (this.enterInitialScopes(), this.nextToken(), this.match(138))
      throw this.raise(Errors.ParseExpressionEmptyInput, this.state.startLoc);
    let expr = this.parseExpression();
    if (!this.match(138))
      throw this.raise(Errors.ParseExpressionExpectsEOF, this.state.startLoc, {
        unexpected: this.input.codePointAt(this.state.start)
      });
    return this.finalizeRemainingComments(), expr.comments = this.comments, expr.errors = this.state.errors, this.optionFlags & 512 && (expr.tokens = createExportedTokens(this.tokens)), expr;
  }
  parseExpression(disallowIn, refExpressionErrors) {
    if (disallowIn ? this.enterDisallowIn() : this.enterAllowIn())
      try {
        return this.parseExpressionBase(refExpressionErrors);
      } finally {
        this.prodParam.exit();
      }
    return this.parseExpressionBase(refExpressionErrors);
  }
  parseExpressionBase(refExpressionErrors) {
    let startLoc = this.state.startLoc, expr = this.parseMaybeAssign(refExpressionErrors);
    if (this.match(8)) {
      let node = this.startNodeAt(startLoc);
      for (node.expressions = [expr]; this.eat(8); )
        node.expressions.push(this.parseMaybeAssign(refExpressionErrors));
      return this.toReferencedList(node.expressions), this.finishNode(node, "SequenceExpression");
    }
    return expr;
  }
  parseMaybeAssignDisallowIn(refExpressionErrors) {
    if (this.enterDisallowIn())
      try {
        return this.parseMaybeAssign(refExpressionErrors);
      } finally {
        this.prodParam.exit();
      }
    return this.parseMaybeAssign(refExpressionErrors);
  }
  parseMaybeAssignAllowIn(refExpressionErrors, isParenItem) {
    if (this.enterAllowIn())
      try {
        return this.parseMaybeAssign(refExpressionErrors, isParenItem);
      } finally {
        this.prodParam.exit();
      }
    return this.parseMaybeAssign(refExpressionErrors, isParenItem);
  }
  setOptionalParametersError(refExpressionErrors) {
    refExpressionErrors.optionalParametersLoc = this.state.startLoc;
  }
  parseMaybeAssign(refExpressionErrors, isParenItem) {
    let startLoc = this.state.startLoc, isYield = this.isContextual(107);
    if (isYield && this.prodParam.hasYield) {
      this.next();
      let left2 = this.parseYield(startLoc);
      return isParenItem && (left2 = this.parseParenItem(left2, startLoc)), left2;
    }
    let ownExpressionErrors, inInitializerScope = !1;
    refExpressionErrors ? ownExpressionErrors = !1 : (refExpressionErrors = new ExpressionErrors(), ownExpressionErrors = !0, this.expressionScope.canBeInParameters() && (this.expressionScope.enter(initializerScope), inInitializerScope = !0)), this.state.canStartArrow = !0;
    let left = this.parseMaybeConditional(refExpressionErrors);
    if (isParenItem && (left = this.parseParenItem(left, startLoc)), tokenIsAssignment(this.state.type) && !(this.match(27) && this.state.lastTokEndLoc.index === this.state.regExpAllowedAt)) {
      let node = this.startNodeAt(startLoc), operator = this.state.value;
      if (node.operator = operator, this.match(25)) {
        this.toAssignable(left, !0), node.left = left;
        let startIndex = startLoc.index;
        refExpressionErrors.doubleProtoLoc != null && refExpressionErrors.doubleProtoLoc.index >= startIndex && (refExpressionErrors.doubleProtoLoc = null), refExpressionErrors.shorthandAssignLoc != null && refExpressionErrors.shorthandAssignLoc.index >= startIndex && (refExpressionErrors.shorthandAssignLoc = null), refExpressionErrors.privateKeyLoc != null && refExpressionErrors.privateKeyLoc.index >= startIndex && (this.checkDestructuringPrivate(refExpressionErrors), refExpressionErrors.privateKeyLoc = null), refExpressionErrors.voidPatternLoc != null && refExpressionErrors.voidPatternLoc.index >= startIndex && (refExpressionErrors.voidPatternLoc = null);
      } else
        node.left = left;
      return this.next(), node.right = this.parseMaybeAssign(), inInitializerScope && this.expressionScope.exit(), this.checkLVal(left, this.finishNode(node, "AssignmentExpression"), void 0, void 0, void 0, void 0, operator === "||=" || operator === "&&=" || operator === "??="), node;
    } else ownExpressionErrors && (this.checkExpressionErrors(refExpressionErrors, !0), inInitializerScope && this.expressionScope.exit());
    if (isYield) {
      let {
        type
      } = this.state;
      if ((this.hasPlugin("v8intrinsic") ? tokenCanStartExpression(type) : tokenCanStartExpression(type) && !this.match(50)) && !this.isAmbiguousPrefixOrIdentifier())
        return this.raiseOverwrite(Errors.YieldNotInGeneratorFunction, startLoc), this.parseYield(startLoc);
    }
    return left;
  }
  parseMaybeConditional(refExpressionErrors) {
    let startLoc = this.state.startLoc, expr = this.parseExprOps(refExpressionErrors);
    return this.shouldExitDescending(expr) ? expr : this.parseConditional(expr, startLoc, refExpressionErrors);
  }
  parseConditional(expr, startLoc, refExpressionErrors) {
    if (this.eat(13)) {
      let node = this.startNodeAt(startLoc);
      return node.test = expr, node.consequent = this.parseMaybeAssignAllowIn(), this.expect(10), node.alternate = this.parseMaybeAssign(), this.finishNode(node, "ConditionalExpression");
    }
    return expr;
  }
  parseMaybeUnaryOrPrivate(refExpressionErrors) {
    return this.match(137) ? this.parsePrivateName() : this.parseMaybeUnary(refExpressionErrors);
  }
  parseExprOps(refExpressionErrors) {
    let startLoc = this.state.startLoc, expr = this.parseMaybeUnaryOrPrivate(refExpressionErrors);
    return this.shouldExitDescending(expr) ? expr : this.parseExprOp(expr, startLoc, -1);
  }
  isEscapedKeywordOperatorAfterLineBreak() {
    return tokenIsKeyword(this.state.type) && this.state.containsEsc && this.hasPrecedingLineBreak();
  }
  isBinaryOperator(op) {
    return tokenIsOperator(op) && (this.prodParam.hasIn || op !== 54) && !this.isEscapedKeywordOperatorAfterLineBreak();
  }
  parseExprOp(left, leftStartLoc, minPrec) {
    if (this.isPrivateName(left)) {
      let value = this.getPrivateNameSV(left), op = this.state.type;
      (minPrec >= tokenOperatorPrecedence(54) || op !== 54 || !this.isBinaryOperator(op)) && this.raise(Errors.PrivateInExpectedIn, leftStartLoc, {
        identifierName: value
      }), this.classScope.usePrivateName(value, leftStartLoc);
    }
    for (; ; ) {
      let suffixed = this.parseExprOpSuffix(left, leftStartLoc, minPrec);
      if (suffixed) {
        left = suffixed;
        continue;
      }
      let op = this.state.type;
      if (!this.isBinaryOperator(op)) return left;
      let prec = tokenOperatorPrecedence(op);
      if (prec > minPrec) {
        if (op === 35 && (this.expectPlugin("pipelineOperator"), this.prodParam.inFSharpPipelineDirectBody))
          return left;
        let node = this.startNodeAt(leftStartLoc);
        node.left = left, node.operator = this.state.value;
        let logical = op === 37 || op === 38, coalesce = op === 36;
        coalesce && (prec = tokenOperatorPrecedence(38)), this.next(), node.right = this.parseExprOpRightExpr(op, prec), left = this.finishNode(node, logical || coalesce ? "LogicalExpression" : "BinaryExpression");
        let nextOp = this.state.type;
        if (coalesce && (nextOp === 37 || nextOp === 38) || logical && nextOp === 36)
          throw this.raise(Errors.MixingCoalesceWithLogical, this.state.startLoc);
      } else
        return left;
    }
  }
  parseExprOpSuffix(_left, _leftStartLoc, _minPrec) {
    return null;
  }
  parseExprOpRightExpr(op, prec) {
    switch (op) {
      case 35:
        switch (this.getPluginOption("pipelineOperator", "proposal")) {
          case "hack":
            return this.withTopicBindingContext(() => this.parseHackPipeBody());
          case "fsharp":
            return this.parseFSharpPipelineBody(prec);
        }
      default:
        return this.parseExprOpBaseRightExpr(op, prec);
    }
  }
  parseExprOpBaseRightExpr(op, prec) {
    let startLoc = this.state.startLoc;
    return this.state.canStartArrow = !1, this.parseExprOp(this.parseMaybeUnaryOrPrivate(), startLoc, tokenIsRightAssociative(op) ? prec - 1 : prec);
  }
  parseHackPipeBody() {
    let {
      startLoc
    } = this.state, body = this.parseMaybeAssign();
    return UnparenthesizedPipeBodyDescriptions.has(body.type) && !body.extra?.parenthesized && this.raise(Errors.PipeUnparenthesizedBody, startLoc, {
      type: body.type
    }), this.topicReferenceWasUsedInCurrentContext() || this.raise(Errors.PipeTopicUnused, startLoc), body;
  }
  checkExponentialAfterUnary(node) {
    this.match(53) && this.raise(Errors.UnexpectedTokenUnaryExponentiation, node.argument);
  }
  parseMaybeUnary(refExpressionErrors, sawUnary) {
    let startLoc = this.state.startLoc, isAwait = this.isContextual(93);
    if (isAwait && this.recordAwaitIfAllowed()) {
      this.next();
      let expr2 = this.parseAwait(startLoc);
      return sawUnary || this.checkExponentialAfterUnary(expr2), expr2;
    }
    if (tokenIsPrefix(this.state.type)) {
      let update = this.match(30), node = this.startNode();
      node.operator = this.state.value, node.prefix = !0, this.state.canStartArrow = !1, this.match(68) && this.expectPlugin("throwExpressions");
      let isDelete = this.match(85);
      if (this.next(), node.argument = this.parseMaybeUnary(null, !0), this.checkExpressionErrors(refExpressionErrors, !0), this.state.strict && isDelete) {
        let arg = unwrapParenthesizedExpression(node.argument);
        arg.type === "Identifier" ? this.raise(Errors.StrictDelete, node) : this.hasPropertyAsPrivateName(arg) && this.raise(Errors.DeletePrivateField, node);
      }
      if (!update)
        return sawUnary || this.checkExponentialAfterUnary(node), this.finishNode(node, "UnaryExpression");
      let result = this.finishNode(node, "UpdateExpression");
      return this.checkLVal(result.argument, result), result;
    }
    let expr = this.parseUpdate(refExpressionErrors);
    if (isAwait) {
      let {
        type
      } = this.state;
      if ((this.hasPlugin("v8intrinsic") ? tokenCanStartExpression(type) : tokenCanStartExpression(type) && !this.match(50)) && !this.isAmbiguousPrefixOrIdentifier())
        return this.raiseOverwrite(Errors.AwaitNotInAsyncContext, startLoc), this.parseAwait(startLoc);
    }
    return expr;
  }
  parseUpdate(refExpressionErrors) {
    let startLoc = this.state.startLoc, expr = this.parseExprSubscripts(refExpressionErrors);
    if (this.checkExpressionErrors(refExpressionErrors, !1)) return expr;
    for (; tokenIsPostfix(this.state.type) && !this.canInsertSemicolon(); ) {
      let node = this.startNodeAt(startLoc);
      node.operator = this.state.value, node.prefix = !1, node.argument = expr, this.next(), this.checkLVal(expr, expr = this.finishNode(node, "UpdateExpression"));
    }
    return expr;
  }
  parseExprSubscripts(refExpressionErrors) {
    let startLoc = this.state.startLoc;
    if (refExpressionErrors != null && (this.match(2) || this.match(0))) {
      let atomExpressionErrors = new ExpressionErrors(), expr2 = this.parseExprAtom(atomExpressionErrors), result = this.parseSubscripts(expr2, startLoc);
      return result !== expr2 ? this.checkExpressionErrors(atomExpressionErrors, !0) : (refExpressionErrors.shorthandAssignLoc ??= atomExpressionErrors.shorthandAssignLoc, refExpressionErrors.doubleProtoLoc ??= atomExpressionErrors.doubleProtoLoc, refExpressionErrors.privateKeyLoc ??= atomExpressionErrors.privateKeyLoc, refExpressionErrors.optionalParametersLoc ??= atomExpressionErrors.optionalParametersLoc, refExpressionErrors.voidPatternLoc ??= atomExpressionErrors.voidPatternLoc), result;
    }
    let expr = this.parseExprAtom(refExpressionErrors);
    return this.shouldExitDescending(expr) ? expr : this.parseSubscripts(expr, startLoc);
  }
  parseSubscripts(base, startLoc, noCalls) {
    switch (this.state.type) {
      case 6:
      case 11:
        if (noCalls) return base;
        break;
      case 12:
      case 14:
      case 0:
      case 20:
      case 21:
      case 31:
      case 43:
      case 47:
        break;
      default:
        return base;
    }
    let state = {
      optionalChainMember: !1,
      maybeAsyncArrow: this.atPossibleAsyncArrow(base),
      stop: !1
    };
    do
      base = this.parseSubscript(base, startLoc, noCalls, state), state.maybeAsyncArrow = !1;
    while (!state.stop);
    return base;
  }
  parseSubscript(base, startLoc, noCalls, state) {
    let {
      type
    } = this.state;
    if (!noCalls && type === 11)
      return this.parseBind(base, startLoc, state);
    if (tokenIsTemplate(type))
      return this.parseTaggedTemplateExpression(base, startLoc, state);
    let optional = !1;
    if (type === 14) {
      if (noCalls && (this.raise(Errors.OptionalChainingNoNew, this.state.startLoc), this.lookaheadCharCode() === 40))
        return this.stopParseSubscript(base, state);
      state.optionalChainMember = optional = !0, this.next();
    }
    if (!noCalls && this.match(6))
      return this.parseCoverCallAndAsyncArrowHead(base, startLoc, state, optional);
    {
      let computed = this.eat(0);
      return computed || optional || this.eat(12) ? this.parseMember(base, startLoc, state, computed, optional) : this.stopParseSubscript(base, state);
    }
  }
  stopParseSubscript(base, state) {
    return state.stop = !0, base;
  }
  parseMember(base, startLoc, state, computed, optional) {
    let node = this.startNodeAt(startLoc);
    return node.object = base, node.computed = computed, computed ? (node.property = this.parseExpression(), this.expect(1)) : this.match(137) ? (base.type === "Super" && this.raise(Errors.SuperPrivateField, startLoc), this.classScope.usePrivateName(this.state.value, this.state.startLoc), node.property = this.parsePrivateName()) : node.property = this.parseIdentifier(!0), state.optionalChainMember ? (node.optional = optional, this.finishNode(node, "OptionalMemberExpression")) : this.finishNode(node, "MemberExpression");
  }
  parseBind(base, startLoc, state) {
    let node = this.startNodeAt(startLoc);
    node.object = base, this.next();
    let callee = this.parseNoCallExpr((base2) => {
      throw this.raise(Errors.UnsupportedBindRHS, base2);
    });
    if (callee.type === "Super" || callee.type === "Import")
      throw this.raise(Errors.UnsupportedBindRHS, callee);
    return node.callee = callee, state.stop = !0, this.parseSubscripts(this.finishNode(node, "BindExpression"), startLoc, !1);
  }
  parseCoverCallAndAsyncArrowHead(base, startLoc, state, optional) {
    let refExpressionErrors = null;
    this.next();
    let node = this.startNodeAt(startLoc);
    node.callee = base;
    let {
      maybeAsyncArrow,
      optionalChainMember
    } = state;
    maybeAsyncArrow && (this.expressionScope.enter(newAsyncArrowScope()), refExpressionErrors = new ExpressionErrors()), optionalChainMember && (node.optional = optional), optional ? node.arguments = this.parseCallExpressionArguments() : node.arguments = this.parseCallExpressionArguments(base.type !== "Super", node, refExpressionErrors);
    let finishedNode = this.finishCallExpression(node, optionalChainMember);
    if (maybeAsyncArrow && !optional) {
      let errorsLength = this.state.errors.length, asyncArrowHead = this.parseAsyncArrowHead(startLoc);
      if (asyncArrowHead) {
        let returnTypeErrors = this.state.errors.length > errorsLength ? this.state.errors.splice(errorsLength) : void 0;
        return state.stop = !0, this.checkDestructuringPrivate(refExpressionErrors), this.expressionScope.validateAsPattern(), this.expressionScope.exit(), returnTypeErrors && this.state.errors.push(...returnTypeErrors), this.parseAsyncArrowFromCallExpression(asyncArrowHead, finishedNode);
      }
    }
    return maybeAsyncArrow && (this.checkExpressionErrors(refExpressionErrors, !0), this.expressionScope.exit()), this.toReferencedList(node.arguments), finishedNode;
  }
  parseTaggedTemplateExpression(base, startLoc, state) {
    let node = this.startNodeAt(startLoc);
    return node.tag = base, node.quasi = this.parseTemplate(!0), state.optionalChainMember && this.raise(Errors.OptionalChainingNoTemplate, startLoc), this.finishNode(node, "TaggedTemplateExpression");
  }
  atPossibleAsyncArrow(base) {
    return base.type === "Identifier" && base.name === "async" && this.state.lastTokEndLoc.index === base.end && !this.canInsertSemicolon() && base.end - base.start === 5 && this.state.canStartArrow;
  }
  finishCallExpression(node, optional) {
    if (node.callee.type === "Import")
      if (node.arguments.length === 0 || node.arguments.length > 2)
        this.raise(Errors.ImportCallArity, node);
      else
        for (let arg of node.arguments)
          arg.type === "SpreadElement" && this.raise(Errors.ImportCallSpreadArgument, arg);
    return this.finishNode(node, optional ? "OptionalCallExpression" : "CallExpression");
  }
  parseCallExpressionArguments(allowPlaceholder, nodeForExtra, refExpressionErrors) {
    let elts = [], first = !0;
    for (; !this.eat(7); ) {
      if (first)
        first = !1;
      else if (this.expect(8), this.match(7)) {
        nodeForExtra && this.addTrailingCommaExtraToNode(nodeForExtra), this.next();
        break;
      }
      let elt = this.parseExprListItem(7, !1, refExpressionErrors, allowPlaceholder);
      elt !== null && elts.push(elt);
    }
    return elts;
  }
  parseAsyncArrowHead(startLoc) {
    return this.match(15) && !this.canInsertSemicolon() ? this.startNodeAt(startLoc) : void 0;
  }
  parseAsyncArrowFromCallExpression(node, call) {
    return this.resetPreviousNodeTrailingComments(call), this.expect(15), this.parseArrowExpression(node, call.arguments, !0, call.extra?.trailingCommaLoc), call.innerComments && setInnerComments(node, call.innerComments), call.callee.trailingComments && setInnerComments(node, call.callee.trailingComments), node;
  }
  parseNoCallExpr(onUnparenthesizedImportExpression) {
    let startLoc = this.state.startLoc, isImport = this.match(79);
    this.state.canStartArrow = !1;
    let base = this.parseExprAtom();
    return isImport && base.type === "ImportExpression" && onUnparenthesizedImportExpression(base), this.parseSubscripts(base, startLoc, !0);
  }
  parseExprAtom(refExpressionErrors) {
    let node, decorators = null, {
      type
    } = this.state;
    switch (type) {
      case 75:
        return this.parseSuper();
      case 79:
        return node = this.startNode(), this.next(), this.match(12) ? this.parseImportMetaPropertyOrPhaseCallOrSyncCall(node) : this.match(6) ? this.optionFlags & 1024 ? this.parseImportCall(node) : this.finishNode(node, "Import") : (this.raise(Errors.UnsupportedImport, this.state.lastTokStartLoc), this.finishNode(node, "Import"));
      case 74:
        return node = this.startNode(), this.next(), this.finishNode(node, "ThisExpression");
      case 86:
        return this.parseDo(this.startNode(), !1);
      case 52:
      case 27:
        return this.readRegexp(), this.parseRegExpLiteral(this.state.value);
      case 134:
        return this.parseNumericLiteral(this.state.value);
      case 135:
        return this.parseBigIntLiteral(this.state.value);
      case 133:
        return this.parseStringLiteral(this.state.value);
      case 80:
        return this.parseNullLiteral();
      case 81:
        return this.parseBooleanLiteral(!0);
      case 82:
        return this.parseBooleanLiteral(!1);
      case 6:
        return this.parseParenAndDistinguishExpression(this.state.canStartArrow);
      case 0:
        return this.parseArrayLike(1, refExpressionErrors);
      case 2:
        return this.parseObjectLike(4, !1, refExpressionErrors);
      case 64:
        return this.parseFunctionOrFunctionSent();
      case 22:
        decorators = this.parseDecorators();
      case 76:
        return this.parseClass(this.maybeTakeDecorators(decorators, this.startNode()), !1);
      case 73:
        return this.parseNewOrNewTarget();
      case 21:
      case 20:
        return this.parseTemplate(!1);
      case 11: {
        node = this.startNode(), this.next(), node.object = null;
        let callee = node.callee = this.parseNoCallExpr((base) => {
          throw this.raise(Errors.UnsupportedBind, base);
        });
        if (callee.type === "MemberExpression")
          return this.finishNode(node, "BindExpression");
        throw this.raise(Errors.UnsupportedBind, callee);
      }
      case 137:
        return this.raise(Errors.PrivateInExpectedIn, this.state.startLoc, {
          identifierName: this.state.value
        }), this.parsePrivateName();
      case 29:
        return this.parseTopicReferenceThenEqualsSign(50, "%");
      case 28:
        return this.parseTopicReferenceThenEqualsSign(40, "^");
      case 33:
      case 34:
        return this.parseTopicReference("hack");
      case 40:
      case 50:
      case 23: {
        let pipeProposal = this.getPluginOption("pipelineOperator", "proposal");
        if (pipeProposal)
          return this.parseTopicReference(pipeProposal);
        throw this.unexpected();
      }
      case 43: {
        let lookaheadCh = this.input.codePointAt(this.nextTokenStart());
        throw (isIdentifierStart(lookaheadCh) || lookaheadCh === 62) && this.expectOnePlugin(["jsx", "flow", "typescript"]), this.unexpected();
      }
      default:
        if (tokenIsIdentifier(type)) {
          if (this.isContextual(126) && this.state.start !== this.classHeritageStart && this.lookaheadInLineCharCode() === 123)
            return this.parseModuleExpression();
          let {
            canStartArrow,
            containsEsc
          } = this.state, id = this.parseIdentifier();
          if (!containsEsc && id.name === "async" && !this.canInsertSemicolon()) {
            let {
              type: type2
            } = this.state;
            if (type2 === 64)
              return this.resetPreviousNodeTrailingComments(id), this.next(), this.parseAsyncFunctionExpression(this.startNodeAtNode(id));
            if (tokenIsIdentifier(type2))
              return canStartArrow && this.lookaheadCharCode() === 61 ? this.parseAsyncArrowUnaryFunction(this.startNodeAtNode(id)) : id;
            if (type2 === 86)
              return this.resetPreviousNodeTrailingComments(id), this.parseDo(this.startNodeAtNode(id), !0);
          }
          return canStartArrow && this.match(15) && !this.canInsertSemicolon() ? (this.next(), this.parseArrowExpression(this.startNodeAtNode(id), [id], !1)) : id;
        } else
          throw this.unexpected();
    }
  }
  parseTopicReferenceThenEqualsSign(topicTokenType, topicTokenValue) {
    let pipeProposal = this.getPluginOption("pipelineOperator", "proposal");
    if (pipeProposal)
      return this.state.type = topicTokenType, this.state.value = topicTokenValue, this.state.pos--, this.state.end--, this.state.endLoc = createPositionWithColumnOffset(this.state.endLoc, -1), this.parseTopicReference(pipeProposal);
    throw this.unexpected();
  }
  parseTopicReference(pipeProposal) {
    let node = this.startNode(), startLoc = this.state.startLoc, tokenType = this.state.type;
    return this.next(), this.finishTopicReference(node, startLoc, pipeProposal, tokenType);
  }
  finishTopicReference(node, startLoc, pipeProposal, tokenType) {
    if (this.testTopicReferenceConfiguration(pipeProposal, startLoc, tokenType))
      return this.topicReferenceIsAllowedInCurrentContext() || this.raise(Errors.PipeTopicUnbound, startLoc), this.registerTopicReference(), this.finishNode(node, "TopicReference");
    throw this.raise(Errors.PipeTopicUnconfiguredToken, startLoc, {
      token: tokenLabelName(tokenType)
    });
  }
  testTopicReferenceConfiguration(pipeProposal, startLoc, tokenType) {
    if (pipeProposal === "hack")
      return this.hasPlugin(["pipelineOperator", {
        topicToken: tokenLabelName(tokenType)
      }]);
    throw this.raise(Errors.PipeTopicRequiresHackPipes, startLoc);
  }
  parseAsyncArrowUnaryFunction(node) {
    this.prodParam.enter(functionFlags(!0, this.prodParam.hasYield));
    let params = [this.parseIdentifier()];
    return this.prodParam.exit(), this.hasPrecedingLineBreak() && this.raise(Errors.LineTerminatorBeforeArrow, this.state.curPosition()), this.expect(15), this.parseArrowExpression(node, params, !0);
  }
  parseDo(node, isAsync) {
    this.expectPlugin("doExpressions"), isAsync && this.expectPlugin("asyncDoExpressions"), node.async = isAsync, this.next();
    let oldLabels = this.state.labels;
    return this.state.labels = [], isAsync ? (this.expressionScope.enter(sharedExpressionScope), this.prodParam.enter(2), node.body = this.parseBlock(), this.prodParam.exit(), this.expressionScope.exit()) : node.body = this.parseBlock(), this.state.labels = oldLabels, this.finishNode(node, "DoExpression");
  }
  parseSuper() {
    let node = this.startNode();
    return this.next(), this.match(6) && !this.scope.allowDirectSuper ? this.raise(Errors.SuperNotAllowed, node) : this.scope.allowSuper || this.raise(Errors.UnexpectedSuper, node), !this.match(6) && !this.match(0) && !this.match(12) && this.raise(Errors.UnsupportedSuper, node), this.finishNode(node, "Super");
  }
  parsePrivateName() {
    let node = this.startNode(), id = this.startNodeAt(createPositionWithColumnOffset(this.state.startLoc, 1)), name = this.state.value;
    return this.next(), node.id = this.createIdentifier(id, name), this.finishNode(node, "PrivateName");
  }
  parseFunctionOrFunctionSent() {
    let node = this.startNode();
    if (this.next(), this.prodParam.hasYield && this.match(12)) {
      let meta = this.createIdentifier(this.startNodeAtNode(node), "function");
      return this.next(), this.match(100) ? this.expectPlugin("functionSent") : this.hasPlugin("functionSent") || this.unexpected(), this.parseMetaProperty(node, meta, "sent");
    }
    return this.parseFunction(node);
  }
  parseMetaProperty(node, meta, propertyName) {
    node.meta = meta;
    let containsEsc = this.state.containsEsc;
    return node.property = this.parseIdentifier(!0), (node.property.name !== propertyName || containsEsc) && this.raise(Errors.UnsupportedMetaProperty, node.property, {
      target: meta.name,
      onlyValidPropertyName: propertyName
    }), this.finishNode(node, "MetaProperty");
  }
  parseImportMetaPropertyOrPhaseCallOrSyncCall(node) {
    if (this.next(), this.isContextual(102) || this.isContextual(94)) {
      let isSource2 = this.match(102);
      return this.expectPlugin(isSource2 ? "sourcePhaseImports" : "deferredImportEvaluation"), this.next(), node.phase = isSource2 ? "source" : "defer", this.parseImportCall(node);
    } else {
      if (this.isContextual(105))
        return this.expectPlugin("importSync"), this.next(), node.sync = !0, this.parseImportCall(node);
      {
        let id = this.createIdentifierAt(this.startNodeAtNode(node), "import", this.state.lastTokStartLoc);
        return this.isContextual(98) && (this.inModule || this.raise(Errors.ImportMetaOutsideModule, id), this.sawUnambiguousESM = !0), this.parseMetaProperty(node, id, "meta");
      }
    }
  }
  parseLiteralAtNode(value, type, node) {
    return this.addExtra(node, "rawValue", value), this.addExtra(node, "raw", this.input.slice(this.offsetToSourcePos(node.start), this.state.end)), node.value = value, this.next(), this.finishNode(node, type);
  }
  parseLiteral(value, type) {
    let node = this.startNode();
    return this.parseLiteralAtNode(value, type, node);
  }
  parseStringLiteral(value) {
    return this.parseLiteral(value, "StringLiteral");
  }
  parseNumericLiteral(value) {
    return this.parseLiteral(value, "NumericLiteral");
  }
  parseBigIntLiteral(value) {
    let bigInt;
    try {
      bigInt = BigInt(value);
    } catch {
      bigInt = null;
    }
    return this.parseLiteral(bigInt, "BigIntLiteral");
  }
  parseRegExpLiteral(value) {
    let node = this.startNode();
    return this.addExtra(node, "raw", this.input.slice(this.offsetToSourcePos(node.start), this.state.end)), node.pattern = value.pattern, node.flags = value.flags, this.next(), this.finishNode(node, "RegExpLiteral");
  }
  parseBooleanLiteral(value) {
    let node = this.startNode();
    return node.value = value, this.next(), this.finishNode(node, "BooleanLiteral");
  }
  parseNullLiteral() {
    let node = this.startNode();
    return this.next(), this.finishNode(node, "NullLiteral");
  }
  parseParenAndDistinguishExpression(canStartArrow) {
    let startLoc = this.state.startLoc, val;
    this.next(), this.expressionScope.enter(newArrowHeadScope());
    let innerStartLoc = this.state.startLoc, exprList = [], refExpressionErrors = new ExpressionErrors(), first = !0, spreadStartLoc, optionalCommaStartLoc;
    for (; !this.match(7); ) {
      if (first)
        first = !1;
      else if (this.expect(8, refExpressionErrors.optionalParametersLoc === null ? null : refExpressionErrors.optionalParametersLoc), this.match(7)) {
        optionalCommaStartLoc = this.state.startLoc;
        break;
      }
      if (this.match(17)) {
        let spreadNodeStartLoc = this.state.startLoc;
        if (spreadStartLoc = this.state.startLoc, exprList.push(this.parseParenItem(this.parseRestBinding(), spreadNodeStartLoc)), !this.checkCommaAfterRest(41))
          break;
      } else
        exprList.push(this.parseMaybeAssignAllowInOrVoidPattern(7, refExpressionErrors, !0));
    }
    let innerEndLoc = this.state.lastTokEndLoc;
    this.expect(7);
    let arrowNode;
    return canStartArrow && this.shouldParseArrow(exprList) && (arrowNode = this.parseArrow(this.startNodeAt(startLoc))) ? (this.checkDestructuringPrivate(refExpressionErrors), this.expressionScope.validateAsPattern(), this.expressionScope.exit(), this.parseArrowExpression(arrowNode, exprList, !1), arrowNode) : (this.expressionScope.exit(), exprList.length || this.unexpected(this.state.lastTokStartLoc), optionalCommaStartLoc && this.unexpected(optionalCommaStartLoc), spreadStartLoc && this.unexpected(spreadStartLoc), this.checkExpressionErrors(refExpressionErrors, !0), this.toReferencedList(exprList, !0), exprList.length > 1 ? (val = this.startNodeAt(innerStartLoc), val.expressions = exprList, this.finishNode(val, "SequenceExpression"), this.resetEndLocation(val, innerEndLoc)) : val = exprList[0], this.wrapParenthesis(startLoc, val));
  }
  wrapParenthesis(startLoc, expression) {
    if (!(this.optionFlags & 2048))
      return this.addExtra(expression, "parenthesized", !0), this.addExtra(expression, "parenStart", startLoc.index), this.takeSurroundingComments(expression, startLoc.index, this.state.lastTokEndLoc.index), expression;
    let parenExpression = this.startNodeAt(startLoc);
    return parenExpression.expression = expression, this.finishNode(parenExpression, "ParenthesizedExpression");
  }
  shouldParseArrow(params) {
    return !this.canInsertSemicolon();
  }
  parseArrow(node) {
    if (this.eat(15))
      return node;
  }
  parseParenItem(node, startLoc) {
    return node;
  }
  parseNewOrNewTarget() {
    let node = this.startNode(), isClassHeritageStart = this.state.start === this.classHeritageStart;
    if (this.next(), isClassHeritageStart && (this.classHeritageStart = this.state.start), this.match(12)) {
      let meta = this.createIdentifier(this.startNodeAtNode(node), "new");
      this.next();
      let metaProp = this.parseMetaProperty(node, meta, "target");
      return this.scope.allowNewTarget || this.raise(Errors.UnexpectedNewTarget, metaProp), metaProp;
    }
    return this.parseNew(node);
  }
  parseNew(node) {
    if (this.parseNewCallee(node), this.eat(6)) {
      let args = this.parseExprList(7);
      this.toReferencedList(args), node.arguments = args;
    } else
      node.arguments = [];
    return this.finishNode(node, "NewExpression");
  }
  parseNewCallee(node) {
    let callee = this.parseNoCallExpr((base) => {
      this.raise(Errors.ImportCallNotNewExpression, base, base);
    });
    node.callee = callee, callee.type === "Import" && this.raise(Errors.ImportCallNotNewExpression, callee), callee.type === "Super" && this.raise(Errors.SuperCallNotNewExpression, callee);
  }
  parseTemplateElement(isTagged) {
    let {
      start,
      startLoc,
      end,
      value
    } = this.state, elemStart = start + 1, elem = this.startNodeAt(createPositionWithColumnOffset(startLoc, 1));
    value === null && (isTagged || this.raise(Errors.InvalidEscapeSequenceTemplate, createPositionWithColumnOffset(this.state.firstInvalidTemplateEscapePos, 1)));
    let isTail = this.match(20), endOffset = isTail ? -1 : -2, elemEnd = end + endOffset;
    elem.value = {
      raw: this.input.slice(elemStart, elemEnd).replace(/\r\n?/g, `
`),
      cooked: value === null ? null : value.slice(1, endOffset)
    }, elem.tail = isTail, this.next();
    let finishedNode = this.finishNode(elem, "TemplateElement");
    return this.resetEndLocation(finishedNode, createPositionWithColumnOffset(this.state.lastTokEndLoc, endOffset)), finishedNode;
  }
  parseTemplate(isTagged) {
    let node = this.startNode(), curElt = this.parseTemplateElement(isTagged), quasis = [curElt], substitutions = [];
    for (; !curElt.tail; )
      substitutions.push(this.parseTemplateSubstitution()), this.readTemplateContinuation(), quasis.push(curElt = this.parseTemplateElement(isTagged));
    return node.expressions = substitutions, node.quasis = quasis, this.finishNode(node, "TemplateLiteral");
  }
  parseTemplateSubstitution() {
    return this.parseExpression();
  }
  parseObjectLike(close, isPattern, refExpressionErrors) {
    let sawProto = !1, first = !0, node = this.startNode();
    for (node.properties = [], this.next(); !this.match(close); ) {
      if (first)
        first = !1;
      else if (this.expect(8), this.match(close)) {
        this.addTrailingCommaExtraToNode(node);
        break;
      }
      let prop;
      isPattern ? prop = this.parseBindingProperty() : (prop = this.parsePropertyDefinition(refExpressionErrors), sawProto = this.checkProto(prop, sawProto, refExpressionErrors)), node.properties.push(prop);
    }
    this.next();
    let type = isPattern ? "ObjectPattern" : "ObjectExpression";
    return this.finishNode(node, type);
  }
  addTrailingCommaExtraToNode(node) {
    this.addExtra(node, "trailingComma", this.state.lastTokStartLoc.index), this.addExtra(node, "trailingCommaLoc", this.state.lastTokStartLoc, !1);
  }
  maybeAsyncOrAccessorProp(prop) {
    return !prop.computed && prop.key.type === "Identifier" && (this.isLiteralPropertyName() || this.match(0) || this.match(51));
  }
  parsePropertyDefinition(refExpressionErrors) {
    let decorators = [], decoratorsStartLoc = this.state.startLoc;
    if (this.match(22))
      for (this.hasPlugin("decorators") && this.raise(Errors.UnsupportedPropertyDecorator, decoratorsStartLoc); this.match(22); )
        decorators.push(this.parseDecorator());
    if (this.match(17))
      return decorators.length && this.unexpected(), this.parseSpread();
    let prop = this.startNodeAt(decoratorsStartLoc), isAsync = !1, isAccessor = !1;
    decorators.length && (prop.decorators = decorators), prop.method = !1;
    let startLoc = this.state.startLoc, isGenerator = this.eat(51);
    this.parsePropertyNamePrefixOperator(prop);
    let containsEsc = this.state.containsEsc;
    if (this.parsePropertyName(prop, refExpressionErrors), !isGenerator && !containsEsc && this.maybeAsyncOrAccessorProp(prop)) {
      let {
        key
      } = prop, keyName = key.name;
      keyName === "async" && !this.hasPrecedingLineBreak() && (isAsync = !0, this.resetPreviousNodeTrailingComments(key), isGenerator = this.eat(51), this.parsePropertyName(prop)), (keyName === "get" || keyName === "set") && (isAccessor = !0, this.resetPreviousNodeTrailingComments(key), prop.kind = keyName, this.match(51) && (isGenerator = !0, this.raise(Errors.AccessorIsGenerator, this.state.curPosition(), {
        kind: keyName
      }), this.next()), this.parsePropertyName(prop));
    }
    return this.parseObjPropValue(prop, startLoc, isGenerator, isAsync, !1, isAccessor, refExpressionErrors);
  }
  getGetterSetterExpectedParamCount(method) {
    return method.kind === "get" ? 0 : 1;
  }
  getObjectOrClassMethodParams(method) {
    return method.params;
  }
  checkGetterSetterParams(method) {
    let paramCount = this.getGetterSetterExpectedParamCount(method), params = this.getObjectOrClassMethodParams(method);
    params.length !== paramCount && this.raise(method.kind === "get" ? Errors.BadGetterArity : Errors.BadSetterArity, method), method.kind === "set" && params[params.length - 1]?.type === "RestElement" && this.raise(Errors.BadSetterRestParameter, method);
  }
  parseObjectMethod(prop, isGenerator, isAsync, isPattern, isAccessor) {
    if (isAccessor) {
      let finishedProp = this.parseMethod(prop, isGenerator, !1, !1, !1, "ObjectMethod");
      return this.checkGetterSetterParams(finishedProp), finishedProp;
    }
    if (isAsync || isGenerator || this.match(6))
      return isPattern && this.unexpected(), prop.kind = "method", prop.method = !0, this.parseMethod(prop, isGenerator, isAsync, !1, !1, "ObjectMethod");
  }
  parseObjectProperty(prop, startLoc, isPattern, refExpressionErrors) {
    if (prop.shorthand = !1, this.eat(10))
      return prop.value = isPattern ? this.parseMaybeDefault(this.state.startLoc) : this.parseMaybeAssignAllowInOrVoidPattern(4, refExpressionErrors), this.finishObjectProperty(prop);
    if (!prop.computed && prop.key.type === "Identifier") {
      if (this.checkReservedWord(prop.key.name, prop.key.start, !0, !1), isPattern)
        prop.value = this.parseMaybeDefault(startLoc, this.cloneIdentifier(prop.key));
      else if (this.match(25)) {
        let shorthandAssignLoc = this.state.startLoc;
        refExpressionErrors != null ? refExpressionErrors.shorthandAssignLoc === null && (refExpressionErrors.shorthandAssignLoc = shorthandAssignLoc) : this.raise(Errors.InvalidCoverInitializedName, shorthandAssignLoc), prop.value = this.parseMaybeDefault(startLoc, this.cloneIdentifier(prop.key));
      } else
        prop.value = this.cloneIdentifier(prop.key);
      return prop.shorthand = !0, this.finishObjectProperty(prop);
    }
  }
  finishObjectProperty(node) {
    return this.finishNode(node, "ObjectProperty");
  }
  parseObjPropValue(prop, startLoc, isGenerator, isAsync, isPattern, isAccessor, refExpressionErrors) {
    let node = this.parseObjectMethod(prop, isGenerator, isAsync, isPattern, isAccessor) || this.parseObjectProperty(prop, startLoc, isPattern, refExpressionErrors);
    return node || this.unexpected(), node;
  }
  parsePropertyName(prop, refExpressionErrors) {
    if (this.eat(0))
      prop.computed = !0, prop.key = this.parseMaybeAssignAllowIn(), this.expect(1);
    else {
      let {
        type,
        value
      } = this.state, key;
      if (tokenIsKeywordOrIdentifier(type))
        key = this.parseIdentifier(!0);
      else
        switch (type) {
          case 134:
            key = this.parseNumericLiteral(value);
            break;
          case 133:
            key = this.parseStringLiteral(value);
            break;
          case 135:
            key = this.parseBigIntLiteral(value);
            break;
          case 137: {
            let privateKeyLoc = this.state.startLoc;
            refExpressionErrors != null ? refExpressionErrors.privateKeyLoc === null && (refExpressionErrors.privateKeyLoc = privateKeyLoc) : this.raise(Errors.UnexpectedPrivateField, privateKeyLoc), key = this.parsePrivateName();
            break;
          }
          default:
            throw this.unexpected();
        }
      prop.key = key, type !== 137 && (prop.computed = !1);
    }
  }
  initFunction(node, isAsync) {
    node.id = null, node.generator = !1, node.async = isAsync;
  }
  parseMethod(node, isGenerator, isAsync, isConstructor, allowDirectSuper, type, inClassScope = !1) {
    this.initFunction(node, isAsync), node.generator = isGenerator, this.scope.enter(530 | (inClassScope ? 576 : 0) | (allowDirectSuper ? 32 : 0)), this.prodParam.enter(functionFlags(isAsync, node.generator)), this.parseFunctionParams(node, isConstructor);
    let finishedNode = this.parseFunctionBodyAndFinish(node, type, !0);
    return this.prodParam.exit(), this.scope.exit(), finishedNode;
  }
  parseArrayLike(close, refExpressionErrors) {
    let node = this.startNode();
    return this.next(), node.elements = this.parseExprList(close, !0, refExpressionErrors, node), this.finishNode(node, "ArrayExpression");
  }
  parseArrowExpression(node, params, isAsync, trailingCommaLoc) {
    this.scope.enter(518);
    let flags = functionFlags(isAsync, !1), hasBlockBody = this.match(2);
    return hasBlockBody || (flags |= this.prodParam.currentFlags() & 24), this.prodParam.enter(flags), this.initFunction(node, isAsync), params && this.setArrowFunctionParameters(node, params, trailingCommaLoc), this.parseFunctionBody(node, !0), hasBlockBody && (this.state.regExpAllowedAt = this.state.lastTokEndLoc.index), this.prodParam.exit(), this.scope.exit(), this.finishNode(node, "ArrowFunctionExpression");
  }
  setArrowFunctionParameters(node, params, trailingCommaLoc) {
    this.toAssignableList(params, trailingCommaLoc, !1), node.params = params;
  }
  parseFunctionBodyAndFinish(node, type, isMethod = !1) {
    return this.parseFunctionBody(node, !1, isMethod), this.finishNode(node, type);
  }
  parseFunctionBody(node, allowExpression, isMethod = !1) {
    let isExpression = allowExpression && !this.match(2);
    if (this.expressionScope.enter(sharedExpressionScope), isExpression)
      node.body = this.parseMaybeAssign(), this.checkParams(node, !1, allowExpression, !1);
    else {
      let oldStrict = this.state.strict, oldLabels = this.state.labels.length ? this.state.labels : null;
      if (oldLabels && (this.state.labels = []), this.prodParam.enter(this.prodParam.currentFlags() | 4), this.match(2)) {
        let body = this.startNode();
        this.state.strictErrors.clear(), this.next();
        let hasStrictModeDirective = this.parseBlockBody(body, !0, !1, 4), nonSimple = !this.isSimpleParamList(node.params);
        hasStrictModeDirective && nonSimple && this.raise(Errors.IllegalLanguageModeDirective, (node.kind === "method" || node.kind === "constructor") && node.key ? this.optionFlags & 256 ? node.key.loc.end : node.key : node);
        let strictModeChanged = !oldStrict && this.state.strict;
        this.checkParams(node, !this.state.strict && !allowExpression && !isMethod && !nonSimple, allowExpression, strictModeChanged), node.id && this.checkStrictBindReservedWord(node.id, 65, strictModeChanged), oldStrict || this.setStrict(!1), this.next(), node.body = this.finishNode(body, "BlockStatement");
      } else
        node.body = this.parseBlock(!1);
      this.prodParam.exit(), oldLabels && (this.state.labels = oldLabels);
    }
    this.expressionScope.exit();
  }
  isSimpleParameter(node) {
    return node.type === "Identifier";
  }
  isSimpleParamList(params) {
    for (let i = 0, len = params.length; i < len; i++)
      if (!this.isSimpleParameter(params[i])) return !1;
    return !0;
  }
  checkParams(node, allowDuplicates, isArrowFunction, strictModeChanged = !0) {
    let {
      params
    } = node;
    if (params.length === 0) return;
    let checkClashes = !allowDuplicates && (params.length > 1 || !this.isSimpleParameter(params[0])) ? /* @__PURE__ */ new Set() : void 0, formalParameters;
    for (let param of params)
      param.type === "Identifier" ? this.checkIdentifier(param, 5, strictModeChanged, checkClashes) : this.checkLVal(param, formalParameters ??= {
        type: "FormalParameters"
      }, 5, checkClashes, strictModeChanged);
  }
  parseExprList(close, allowEmpty, refExpressionErrors, nodeForExtra) {
    let elts = [], first = !0;
    for (; !this.eat(close); ) {
      if (first)
        first = !1;
      else if (this.expect(8), this.match(close)) {
        nodeForExtra && this.addTrailingCommaExtraToNode(nodeForExtra), this.next();
        break;
      }
      let elt = this.parseExprListItem(close, allowEmpty, refExpressionErrors);
      (elt !== null || allowEmpty) && elts.push(elt);
    }
    return elts;
  }
  parseExprListItem(close, allowEmpty, refExpressionErrors, allowPlaceholder) {
    let elt;
    if (this.match(8))
      allowEmpty || this.raise(Errors.UnexpectedToken, this.state.curPosition(), {
        unexpected: ","
      }), elt = null;
    else if (this.match(17)) {
      let spreadNodeStartLoc = this.state.startLoc;
      elt = this.parseParenItem(this.parseSpread(refExpressionErrors), spreadNodeStartLoc);
    } else if (this.match(13)) {
      this.expectPlugin("partialApplication"), allowPlaceholder || this.raise(Errors.UnexpectedArgumentPlaceholder, this.state.startLoc);
      let node = this.startNode();
      this.next(), elt = this.finishNode(node, "ArgumentPlaceholder");
    } else
      elt = this.parseMaybeAssignAllowInOrVoidPattern(close, refExpressionErrors, !0);
    return elt;
  }
  parseIdentifier(liberal) {
    let node = this.startNode(), name = this.parseIdentifierName(liberal);
    return this.createIdentifier(node, name);
  }
  createIdentifier(node, name) {
    return node.name = name, this.optionFlags & 256 && (node.loc.identifierName = name), this.finishNode(node, "Identifier");
  }
  createIdentifierAt(node, name, endLoc) {
    return node.name = name, this.optionFlags & 256 && (node.loc.identifierName = name), this.finishNodeAt(node, "Identifier", endLoc);
  }
  parseIdentifierName(liberal) {
    let name, {
      start,
      type
    } = this.state;
    tokenIsKeywordOrIdentifier(type) ? name = this.state.value : this.unexpected();
    let tokenIsKeyword2 = tokenKeywordOrIdentifierIsKeyword(type);
    return liberal ? tokenIsKeyword2 && this.replaceToken(131) : (this.setLoc(this.state.startLoc), this.checkReservedWord(name, this.sourceToOffsetPos(start), tokenIsKeyword2, !1)), this.next(), name;
  }
  checkReservedWord(word, startLoc, checkKeywords, isBinding) {
    if (word.length > 10 || !canBeReservedWord(word))
      return;
    if (checkKeywords && isKeyword(word)) {
      this.raise(Errors.UnexpectedKeyword, startLoc, {
        keyword: word
      });
      return;
    }
    if ((this.state.strict ? isBinding ? isStrictBindReservedWord : isStrictReservedWord : isReservedWord)(word, this.inModule)) {
      this.raise(Errors.UnexpectedReservedWord, startLoc, {
        reservedWord: word
      });
      return;
    } else if (word === "yield") {
      if (this.prodParam.hasYield) {
        this.raise(Errors.YieldBindingIdentifier, startLoc);
        return;
      }
    } else if (word === "await") {
      if (this.prodParam.hasAwait) {
        this.raise(Errors.AwaitBindingIdentifier, startLoc);
        return;
      }
      if (this.scope.inStaticBlock) {
        this.raise(Errors.AwaitBindingIdentifierInStaticBlock, startLoc);
        return;
      }
      this.expressionScope.recordAsyncArrowParametersError(startLoc);
    } else if (word === "arguments" && this.scope.inClassAndNotInNonArrowFunction) {
      this.raise(Errors.ArgumentsInClass, startLoc);
      return;
    }
  }
  recordAwaitIfAllowed(unambiguous = !1) {
    let isAwaitAllowed = this.prodParam.hasAwait;
    return isAwaitAllowed && this.prodParam.allowsTopLevelAwait && (this.state.hasTopLevelAwait = !0, unambiguous && !(this.optionFlags & 1) && (this.sawUnambiguousESM = !0)), isAwaitAllowed;
  }
  parseAwait(startLoc, soloAwait) {
    let startIndex = startLoc.index, node = this.startNodeAt(startLoc);
    return this.expressionScope.recordParameterInitializerError(Errors.AwaitExpressionFormalParameter, startIndex), this.eat(51) && this.raise(Errors.ObsoleteAwaitStar, startLoc), this.prodParam.allowsTopLevelAwait && !(this.optionFlags & 1) && (this.isAmbiguousPrefixOrIdentifier() ? this.ambiguousScriptDifferentAst = !0 : this.sawUnambiguousESM = !0), soloAwait || (this.state.canStartArrow = !1, node.argument = this.parseMaybeUnary(null, !0)), this.finishNode(node, "AwaitExpression");
  }
  isAmbiguousPrefixOrIdentifier() {
    if (this.hasPrecedingLineBreak()) return !0;
    let {
      type
    } = this.state;
    return type === 49 || type === 6 || type === 0 || tokenIsTemplate(type) || type === 99 && !this.state.containsEsc || type === 136 || type === 52 || this.hasPlugin("v8intrinsic") && type === 50;
  }
  parseYield(startLoc) {
    let node = this.startNodeAt(startLoc);
    this.expressionScope.recordParameterInitializerError(Errors.YieldInParameter, startLoc.index);
    let delegating = !1, argument = null;
    if (!this.hasPrecedingLineBreak())
      switch (delegating = this.eat(51), this.state.type) {
        case 9:
        case 138:
        case 4:
        case 7:
        case 1:
        case 5:
        case 10:
        case 8:
          if (!delegating) break;
        case 54:
          if (this.options.annexB && !delegating) break;
        default:
          argument = this.parseMaybeAssign();
      }
    return argument || (this.state.regExpAllowedAt = this.state.lastTokEndLoc.index), node.delegate = delegating, node.argument = argument, this.finishNode(node, "YieldExpression");
  }
  parseImportCall(node) {
    this.expect(6);
    let args = this.parseCallExpressionArguments();
    if (this.toReferencedList(args), args.length === 0 || args.length > 2)
      this.raise(Errors.ImportCallArity, node, node);
    else
      for (let arg of args)
        arg.type === "SpreadElement" && this.raise(Errors.ImportCallSpreadArgument, arg, node);
    return node.source = args[0], node.options = args[1] ?? null, this.finishNode(node, "ImportExpression");
  }
  withTopicBindingContext(callback) {
    let oldInHackPipelineBody = this.state.inHackPipelineBody;
    this.state.inHackPipelineBody = !0;
    let oldSeenTopicReference = this.state.seenTopicReference;
    this.state.seenTopicReference = !1;
    try {
      return callback();
    } finally {
      this.state.inHackPipelineBody = oldInHackPipelineBody, this.state.seenTopicReference = oldSeenTopicReference;
    }
  }
  enterAllowIn() {
    let flags = this.prodParam.currentFlags();
    return 24 & ~flags ? (this.prodParam.enter(flags | 8 | 16), !0) : !1;
  }
  enterDisallowIn() {
    let flags = this.prodParam.currentFlags(), prodParamToClear = 8 & flags, prodParamToSet = 16 & ~flags;
    return prodParamToClear || prodParamToSet ? (this.prodParam.enter(flags & -9 | 16), !0) : !1;
  }
  registerTopicReference() {
    this.state.seenTopicReference = !0;
  }
  topicReferenceIsAllowedInCurrentContext() {
    return this.state.inHackPipelineBody;
  }
  topicReferenceWasUsedInCurrentContext() {
    return this.state.seenTopicReference;
  }
  parseFSharpPipelineBody(prec) {
    let startLoc = this.state.startLoc;
    this.prodParam.enter(this.prodParam.currentFlags() & -17);
    let ret;
    if (this.isContextual(93) && this.recordAwaitIfAllowed()) {
      this.next(), ret = this.parseAwait(startLoc, !0);
      let nextOp = this.state.type;
      nextOp !== 35 && this.isBinaryOperator(nextOp) && this.raise(Errors.PipelineUnparenthesized, startLoc);
    } else
      this.state.canStartArrow = !0, ret = this.parseExprOp(this.parseMaybeUnaryOrPrivate(), startLoc, prec);
    return this.prodParam.exit(), ret;
  }
  parseModuleExpression() {
    this.expectPlugin("moduleBlocks");
    let node = this.startNode();
    this.next(), this.match(2) || this.unexpected(null, 2);
    let program = this.startNodeAt(this.state.endLoc);
    this.next();
    let revertScopes = this.initializeScopes(!0);
    this.enterInitialScopes();
    let outerSawUnambiguousESM = this.sawUnambiguousESM;
    try {
      node.body = this.parseProgram(program, 4, "module");
    } finally {
      this.sawUnambiguousESM = outerSawUnambiguousESM, revertScopes();
    }
    return this.finishNode(node, "ModuleExpression");
  }
  parseVoidPattern(refExpressionErrors) {
    this.expectPlugin("discardBinding");
    let node = this.startNode();
    return refExpressionErrors != null && (refExpressionErrors.voidPatternLoc = this.state.startLoc), this.next(), this.finishNode(node, "VoidPattern");
  }
  parseMaybeAssignAllowInOrVoidPattern(close, refExpressionErrors, isParenItem) {
    if (refExpressionErrors != null && this.match(84)) {
      let nextCode = this.lookaheadCharCode();
      if (nextCode === 44 || nextCode === (close === 1 ? 93 : close === 4 ? 125 : 41) || nextCode === 61)
        return this.parseMaybeDefault(this.state.startLoc, this.parseVoidPattern(refExpressionErrors));
    }
    return this.parseMaybeAssignAllowIn(refExpressionErrors, isParenItem);
  }
  parsePropertyNamePrefixOperator(prop) {
  }
}, loopLabel = {
  kind: 1
}, switchLabel = {
  kind: 2
}, loneSurrogate = /[\uD800-\uDFFF]/u, keywordRelationalOperator = /in(?:stanceof)?/y, keywordLikeWord = /[a-z]{2,10}/y;
function createExportedTokens(tokens) {
  for (let i = 0; i < tokens.length; i++) {
    let token = tokens[i], {
      type
    } = token;
    typeof type == "number" && (token.type = getExportedToken(type));
  }
  return tokens;
}
var StatementParser = class extends ExpressionParser {
  parseTopLevel(file, program) {
    return file.program = this.parseProgram(program, 138, this.options.sourceType === "module" ? "module" : "script"), file.comments = this.comments, this.optionFlags & 512 && (file.tokens = createExportedTokens(this.tokens)), this.finishNode(file, "File");
  }
  parseProgram(program, end, sourceType) {
    program.sourceType = sourceType, program.interpreter = this.parseInterpreterDirective();
    let oldStrict = this.state.strict;
    if (this.parseBlockBody(program, !0, !0, end), oldStrict || this.setStrict(!1), this.next(), this.inModule) {
      if (!(this.optionFlags & 64) && this.scope.undefinedExports.size > 0)
        for (let [localName, at] of Array.from(this.scope.undefinedExports))
          this.raise(Errors.ModuleExportUndefined, at, {
            localName
          });
      this.addExtra(program, "topLevelAwait", this.state.hasTopLevelAwait);
    }
    let finishedProgram;
    return end === 138 ? finishedProgram = this.finishNode(program, "Program") : finishedProgram = this.finishNodeAt(program, "Program", createPositionWithColumnOffset(this.state.startLoc, -1)), finishedProgram;
  }
  stmtToDirective(stmt) {
    let directive = this.castNodeTo(stmt, "Directive"), directiveLiteral = this.castNodeTo(stmt.expression, "DirectiveLiteral"), expressionValue = directiveLiteral.value, raw = this.input.slice(this.offsetToSourcePos(directiveLiteral.start), this.offsetToSourcePos(directiveLiteral.end)), val = directiveLiteral.value = raw.slice(1, -1);
    return this.addExtra(directiveLiteral, "raw", raw), this.addExtra(directiveLiteral, "rawValue", val), this.addExtra(directiveLiteral, "expressionValue", expressionValue), directive.value = directiveLiteral, delete stmt.expression, directive;
  }
  parseInterpreterDirective() {
    if (!this.match(24))
      return null;
    let node = this.startNode();
    return node.value = this.state.value, this.next(), this.finishNode(node, "InterpreterDirective");
  }
  isLet() {
    return this.isContextual(97) ? this.hasFollowingBindingAtom() : !1;
  }
  isUsing() {
    return this.isContextual(106) ? this.nextTokenIsIdentifierOnSameLine() : !1;
  }
  isForUsing() {
    if (!this.isContextual(106))
      return !1;
    let next = this.nextTokenInLineStart(), nextCh = this.codePointAtPos(next);
    if (this.isUnparsedContextual(next, "of")) {
      let nextCharAfterOf = this.lookaheadCharCodeSince(next + 2);
      if (nextCharAfterOf !== 61 && nextCharAfterOf !== 58 && nextCharAfterOf !== 59)
        return !1;
    }
    return !!(this.chStartsBindingIdentifier(nextCh, next) || this.isUnparsedContextual(next, "void"));
  }
  nextTokenIsIdentifierOnSameLine() {
    let next = this.nextTokenInLineStart(), nextCh = this.codePointAtPos(next);
    return this.chStartsBindingIdentifier(nextCh, next);
  }
  isAwaitUsing() {
    if (!this.isContextual(93))
      return !1;
    let next = this.nextTokenInLineStart();
    if (this.isUnparsedContextual(next, "using")) {
      next = this.nextTokenInLineStartSince(next + 5);
      let nextCh = this.codePointAtPos(next);
      if (this.chStartsBindingIdentifier(nextCh, next))
        return !0;
    }
    return !1;
  }
  chStartsBindingIdentifier(ch, pos) {
    if (isIdentifierStart(ch)) {
      if (keywordRelationalOperator.lastIndex = pos, keywordRelationalOperator.test(this.input)) {
        let endCh = this.codePointAtPos(keywordRelationalOperator.lastIndex);
        if (!isIdentifierChar(endCh) && endCh !== 92)
          return !1;
      }
      return !0;
    } else return ch === 92;
  }
  isReservedWordOnNewLineAfterLet(pos) {
    if (!hasNewLine(this.input, this.state.end, pos) || (keywordLikeWord.lastIndex = pos, !keywordLikeWord.test(this.input)))
      return !1;
    let end = keywordLikeWord.lastIndex, endCh = this.codePointAtPos(end);
    if (isIdentifierChar(endCh) || endCh === 92)
      return !1;
    let word = this.input.slice(pos, end);
    return isKeyword(word) || isReservedWord(word, !1);
  }
  chStartsBindingPattern(ch) {
    return ch === 91 || ch === 123;
  }
  hasFollowingBindingAtom() {
    let next = this.nextTokenStart(), nextCh = this.codePointAtPos(next);
    return this.chStartsBindingPattern(nextCh) || this.chStartsBindingIdentifier(nextCh, next);
  }
  hasInLineFollowingBindingIdentifierOrBrace() {
    let next = this.nextTokenInLineStart(), nextCh = this.codePointAtPos(next);
    return nextCh === 123 || this.chStartsBindingIdentifier(nextCh, next);
  }
  recordUsingIfAllowed() {
    return this.scope.inTopLevel ? (this.sawUnambiguousESM = !0, this.scope.inModule) : !this.scope.inBareCaseStatement;
  }
  parseModuleItem() {
    return this.parseStatementLike(15);
  }
  parseStatementListItem() {
    return this.parseStatementLike(6 | (!this.options.annexB || this.state.strict ? 0 : 8));
  }
  parseStatementOrSloppyAnnexBFunctionDeclaration(allowLabeledFunction = !1) {
    let flags = 0;
    return this.options.annexB && !this.state.strict && (flags |= 4, allowLabeledFunction && (flags |= 8)), this.parseStatementLike(flags);
  }
  parseStatement() {
    return this.parseStatementLike(0);
  }
  parseStatementLike(flags) {
    let decorators = null;
    return this.match(22) && (decorators = this.parseDecorators(!0)), this.parseStatementContent(flags, decorators);
  }
  parseStatementContent(flags, decorators) {
    let startType = this.state.type, node = this.startNode(), allowDeclaration = !!(flags & 2), allowFunctionDeclaration = !!(flags & 4), topLevel = flags & 1;
    switch (startType) {
      case 56:
        return this.parseBreakContinueStatement(node, !0);
      case 59:
        return this.parseBreakContinueStatement(node, !1);
      case 60:
        return this.parseDebuggerStatement(node);
      case 86:
        return this.parseDoWhileStatement(node);
      case 87:
        return this.parseForStatement(node);
      case 64:
        if (this.lookaheadCharCode() === 46) break;
        return allowFunctionDeclaration || this.raise(this.state.strict ? Errors.StrictFunction : this.options.annexB ? Errors.SloppyFunctionAnnexB : Errors.SloppyFunction, this.state.startLoc), this.parseFunctionStatement(node, !1, flags);
      case 76:
        return allowDeclaration || this.unexpected(), this.parseClass(this.maybeTakeDecorators(decorators, node), !0);
      case 104:
        if (!this.state.containsEsc && this.nextTokenIsIdentifierOnSameLine())
          return this.expectPlugin("structs"), allowDeclaration || this.unexpected(), this.parseStructDeclaration(node, !1);
        break;
      case 65:
        return this.parseIfStatement(node);
      case 66:
        return this.parseReturnStatement(node);
      case 67:
        return this.parseSwitchStatement(node);
      case 68:
        return this.parseThrowStatement(node);
      case 69:
        return this.parseTryStatement(node);
      case 93:
        if (this.isAwaitUsing())
          return this.recordUsingIfAllowed() ? allowDeclaration ? this.recordAwaitIfAllowed(!0) || this.raise(Errors.AwaitUsingNotInAsyncContext, node) : this.raise(Errors.UnexpectedLexicalDeclaration, node) : this.raise(Errors.UnexpectedUsingDeclaration, node), this.next(), this.parseVarStatement(node, "await using");
        break;
      case 106:
        if (this.state.containsEsc || !this.hasInLineFollowingBindingIdentifierOrBrace())
          break;
        return this.recordUsingIfAllowed() ? allowDeclaration || this.raise(Errors.UnexpectedLexicalDeclaration, this.state.startLoc) : this.raise(Errors.UnexpectedUsingDeclaration, this.state.startLoc), this.parseVarStatement(node, "using");
      case 97: {
        if (this.state.containsEsc)
          break;
        let next = this.nextTokenStart(), nextCh = this.codePointAtPos(next);
        if (nextCh !== 91 && (!allowDeclaration && this.hasFollowingLineBreak() || !this.chStartsBindingIdentifier(nextCh, next) && nextCh !== 123 || this.isReservedWordOnNewLineAfterLet(next)))
          break;
      }
      case 71:
        allowDeclaration || this.raise(Errors.UnexpectedLexicalDeclaration, this.state.startLoc);
      case 70: {
        let kind = this.state.value;
        return this.parseVarStatement(node, kind);
      }
      case 88:
        return this.parseWhileStatement(node);
      case 72:
        return this.parseWithStatement(node);
      case 2:
        return this.parseBlock();
      case 9:
        return this.parseEmptyStatement(node);
      case 79: {
        let nextTokenCharCode = this.lookaheadCharCode();
        if (nextTokenCharCode === 40 || nextTokenCharCode === 46)
          break;
      }
      case 78: {
        !(this.optionFlags & 8) && !topLevel && this.raise(Errors.UnexpectedImportExport, this.state.startLoc), this.next();
        let result;
        return startType === 79 ? result = this.parseImport(node) : result = this.parseExport(node, decorators), this.assertModuleNodeAllowed(result), result;
      }
      default:
        if (this.isAsyncFunction())
          return allowDeclaration || this.raise(Errors.AsyncFunctionInSingleStatementContext, this.state.startLoc), this.next(), this.parseFunctionStatement(node, !0, flags);
    }
    let maybeName = this.state.value;
    if (startType === 89 && this.lookahead().type === 10) {
      let label = this.parseIdentifier(!0);
      return this.next(), this.parseLabeledStatement(node, maybeName, label, flags);
    }
    let expr = this.parseExpression();
    return tokenIsIdentifier(startType) && expr.type === "Identifier" && this.eat(10) ? this.parseLabeledStatement(node, maybeName, expr, flags) : this.parseExpressionStatement(node, expr, flags);
  }
  assertModuleNodeAllowed(node) {
    !(this.optionFlags & 8) && !this.inModule && this.raise(Errors.ImportOutsideModule, node);
  }
  maybeTakeDecorators(maybeDecorators, classNode, exportNode) {
    return maybeDecorators && (classNode.decorators?.length ? (this.raise(Errors.DecoratorsBeforeAfterExport, classNode.decorators[0]), classNode.decorators.unshift(...maybeDecorators)) : classNode.decorators = maybeDecorators, this.resetStartLocationFromNode(classNode, maybeDecorators[0]), exportNode && this.resetStartLocationFromNode(exportNode, classNode)), classNode;
  }
  canHaveLeadingDecorator() {
    return this.match(76);
  }
  parseDecorators(allowExport) {
    let decorators = [];
    do
      decorators.push(this.parseDecorator());
    while (this.match(22));
    if (this.match(78))
      allowExport || this.unexpected();
    else if (!this.canHaveLeadingDecorator())
      throw this.raise(Errors.UnexpectedLeadingDecorator, this.state.startLoc);
    return decorators;
  }
  parseDecorator() {
    this.expectOnePlugin(["decorators", "decorators-legacy"]);
    let node = this.startNode();
    if (this.next(), this.hasPlugin("decorators")) {
      let startLoc = this.state.startLoc, expr;
      if (this.match(6)) {
        let startLoc2 = this.state.startLoc;
        this.next(), expr = this.parseExpression(), this.expect(7), expr = this.wrapParenthesis(startLoc2, expr);
        let paramsStartLoc = this.state.startLoc;
        node.expression = this.parseMaybeDecoratorArguments(expr, startLoc2), node.expression !== expr && this.raise(Errors.DecoratorArgumentsOutsideParentheses, paramsStartLoc);
      } else {
        for (expr = this.parseIdentifier(!1); this.eat(12); ) {
          let node2 = this.startNodeAt(startLoc);
          node2.object = expr, this.match(137) ? (this.classScope.usePrivateName(this.state.value, this.state.startLoc), node2.property = this.parsePrivateName()) : node2.property = this.parseIdentifier(!0), node2.computed = !1, expr = this.finishNode(node2, "MemberExpression");
        }
        node.expression = this.parseMaybeDecoratorArguments(expr, startLoc);
      }
    } else
      this.state.canStartArrow = !1, node.expression = this.parseExprSubscripts();
    return this.finishNode(node, "Decorator");
  }
  parseMaybeDecoratorArguments(expr, startLoc) {
    if (this.eat(6)) {
      let node = this.startNodeAt(startLoc);
      return node.callee = expr, node.arguments = this.parseCallExpressionArguments(), this.toReferencedList(node.arguments), this.finishNode(node, "CallExpression");
    }
    return expr;
  }
  parseBreakContinueStatement(node, isBreak) {
    return this.next(), this.isLineTerminator() ? node.label = null : (node.label = this.parseIdentifier(this.match(89)), this.semicolon()), this.verifyBreakContinue(node, isBreak), this.finishNode(node, isBreak ? "BreakStatement" : "ContinueStatement");
  }
  verifyBreakContinue(node, isBreak) {
    let i;
    for (i = 0; i < this.state.labels.length; ++i) {
      let lab = this.state.labels[i];
      if ((node.label == null || lab.name === node.label.name) && (lab.kind != null && (isBreak || lab.kind === 1) || node.label && isBreak))
        break;
    }
    if (i === this.state.labels.length) {
      let type = isBreak ? "BreakStatement" : "ContinueStatement";
      this.raise(Errors.IllegalBreakContinue, node, {
        type
      });
    }
  }
  parseDebuggerStatement(node) {
    return this.next(), this.semicolon(), this.finishNode(node, "DebuggerStatement");
  }
  parseHeaderExpression() {
    this.expect(6);
    let val = this.parseExpression();
    return this.expect(7), val;
  }
  parseDoWhileStatement(node) {
    return this.next(), this.state.labels.push(loopLabel), node.body = this.parseStatement(), this.state.labels.pop(), this.expect(88), node.test = this.parseHeaderExpression(), this.eat(9), this.finishNode(node, "DoWhileStatement");
  }
  parseForStatement(node) {
    this.next(), this.state.labels.push(loopLabel);
    let awaitAt = null;
    if (this.isContextual(93) && this.recordAwaitIfAllowed(!0) && (awaitAt = this.state.startLoc, this.next()), this.scope.enter(0), this.expect(6), this.match(9))
      return awaitAt !== null && this.unexpected(awaitAt), this.parseFor(node, null);
    let startsWithLet = this.isContextual(97);
    {
      let startsWithAwaitUsing = this.isAwaitUsing(), starsWithUsingDeclaration = startsWithAwaitUsing || this.isForUsing(), isLetOrUsing = startsWithLet && this.hasFollowingBindingAtom() || starsWithUsingDeclaration;
      if (this.match(70) || this.match(71) || isLetOrUsing) {
        let initNode = this.startNode(), kind;
        startsWithAwaitUsing ? (kind = "await using", this.recordAwaitIfAllowed(!0) || this.raise(Errors.AwaitUsingNotInAsyncContext, this.state.startLoc), this.next()) : kind = this.state.value, this.next(), this.parseVar(initNode, !0, kind);
        let init2 = this.finishNode(initNode, "VariableDeclaration"), isForIn = this.match(54);
        return isForIn && starsWithUsingDeclaration && this.raise(Errors.ForInUsing, init2), (isForIn || this.isContextual(99)) && init2.declarations.length === 1 ? this.parseForX(node, init2, awaitAt) : (awaitAt !== null && this.unexpected(awaitAt), this.parseFor(node, init2));
      }
    }
    let startsWithAsync = this.isContextual(92), refExpressionErrors = new ExpressionErrors(), init = this.parseExpression(!0, refExpressionErrors), isForOf = this.isContextual(99);
    if (isForOf && (startsWithLet && this.raise(Errors.ForOfLet, init), awaitAt === null && startsWithAsync && init.type === "Identifier" && this.raise(Errors.ForOfAsync, init)), isForOf || this.match(54)) {
      this.checkDestructuringPrivate(refExpressionErrors), this.toAssignable(init, !0);
      let type = isForOf ? "ForOfStatement" : "ForInStatement";
      return this.checkLVal(init, {
        type
      }), this.parseForX(node, init, awaitAt);
    } else
      this.checkExpressionErrors(refExpressionErrors, !0);
    return awaitAt !== null && this.unexpected(awaitAt), this.parseFor(node, init);
  }
  parseFunctionStatement(node, isAsync, statementFlags) {
    this.next();
    let flags = 1 | (isAsync ? 8 : 0);
    return !(statementFlags & 2) && statementFlags & 4 && (flags |= 16, statementFlags & 8 || (flags |= 2)), this.parseFunction(node, flags);
  }
  parseIfStatement(node) {
    return this.next(), node.test = this.parseHeaderExpression(), node.consequent = this.parseStatementOrSloppyAnnexBFunctionDeclaration(), node.alternate = this.eat(62) ? this.parseStatementOrSloppyAnnexBFunctionDeclaration() : null, this.finishNode(node, "IfStatement");
  }
  parseReturnStatement(node) {
    return this.prodParam.hasReturn || this.raise(Errors.IllegalReturn, this.state.startLoc), this.next(), this.isLineTerminator() ? node.argument = null : (node.argument = this.parseExpression(), this.semicolon()), this.finishNode(node, "ReturnStatement");
  }
  parseSwitchStatement(node) {
    this.next(), node.discriminant = this.parseHeaderExpression();
    let cases = node.cases = [];
    this.expect(2), this.state.labels.push(switchLabel), this.scope.enter(256);
    let cur;
    for (let sawDefault; !this.match(4); )
      if (this.match(57) || this.match(61)) {
        let isCase = this.match(57);
        cur && this.finishNode(cur, "SwitchCase"), cases.push(cur = this.startNode()), cur.consequent = [], this.next(), isCase ? cur.test = this.parseExpression() : (sawDefault && this.raise(Errors.MultipleDefaultsInSwitch, this.state.lastTokStartLoc), sawDefault = !0, cur.test = null), this.expect(10);
      } else
        cur ? cur.consequent.push(this.parseStatementListItem()) : this.unexpected();
    return this.scope.exit(), cur && this.finishNode(cur, "SwitchCase"), this.next(), this.state.labels.pop(), this.finishNode(node, "SwitchStatement");
  }
  parseThrowStatement(node) {
    return this.next(), this.hasPrecedingLineBreak() && this.raise(Errors.NewlineAfterThrow, this.state.lastTokEndLoc), node.argument = this.parseExpression(), this.semicolon(), this.finishNode(node, "ThrowStatement");
  }
  parseCatchClauseParam() {
    let param = this.parseBindingAtom();
    return this.scope.enter(this.options.annexB && param.type === "Identifier" ? 8 : 0), this.checkLVal(param, {
      type: "CatchClause"
    }, 9), param;
  }
  parseTryStatement(node) {
    if (this.next(), node.block = this.parseBlock(), node.handler = null, this.match(58)) {
      let clause = this.startNode();
      this.next(), this.match(6) ? (this.expect(6), clause.param = this.parseCatchClauseParam(), this.expect(7)) : (clause.param = null, this.scope.enter(0)), clause.body = this.parseBlock(!1), this.scope.exit(), node.handler = this.finishNode(clause, "CatchClause");
    }
    return node.finalizer = this.eat(63) ? this.parseBlock() : null, !node.handler && !node.finalizer && this.raise(Errors.NoCatchOrFinally, node), this.finishNode(node, "TryStatement");
  }
  parseVarStatement(node, kind, allowMissingInitializer = !1) {
    return this.next(), this.parseVar(node, !1, kind, allowMissingInitializer), this.semicolon(), this.finishNode(node, "VariableDeclaration");
  }
  parseWhileStatement(node) {
    return this.next(), node.test = this.parseHeaderExpression(), this.state.labels.push(loopLabel), node.body = this.parseStatement(), this.state.labels.pop(), this.finishNode(node, "WhileStatement");
  }
  parseWithStatement(node) {
    return this.state.strict && this.raise(Errors.StrictWith, this.state.startLoc), this.next(), node.object = this.parseHeaderExpression(), node.body = this.parseStatement(), this.finishNode(node, "WithStatement");
  }
  parseEmptyStatement(node) {
    return this.next(), this.finishNode(node, "EmptyStatement");
  }
  parseLabeledStatement(node, maybeName, expr, flags) {
    for (let label of this.state.labels)
      if (label.name === maybeName) {
        this.raise(Errors.LabelRedeclaration, expr, {
          labelName: maybeName
        });
        break;
      }
    let kind = tokenIsLoop(this.state.type) ? 1 : this.match(67) ? 2 : null;
    for (let i = this.state.labels.length - 1; i >= 0; i--) {
      let label = this.state.labels[i];
      if (label.statementStart === node.start)
        label.statementStart = this.sourceToOffsetPos(this.state.start), label.kind = kind;
      else
        break;
    }
    return this.state.labels.push({
      name: maybeName,
      kind,
      statementStart: this.sourceToOffsetPos(this.state.start)
    }), node.body = flags & 8 ? this.parseStatementOrSloppyAnnexBFunctionDeclaration(!0) : this.parseStatement(), this.state.labels.pop(), node.label = expr, this.finishNode(node, "LabeledStatement");
  }
  parseExpressionStatement(node, expr, _flags) {
    return node.expression = expr, this.semicolon(), this.finishNode(node, "ExpressionStatement");
  }
  parseBlock(createNewLexicalScope = !0) {
    let node = this.startNode();
    return this.expect(2), createNewLexicalScope && this.scope.enter(0), this.parseBlockBody(node, !1, !1, 4), this.next(), createNewLexicalScope && this.scope.exit(), this.finishNode(node, "BlockStatement");
  }
  isValidDirective(stmt) {
    return stmt.type === "ExpressionStatement" && stmt.expression.type === "StringLiteral" && !stmt.expression.extra.parenthesized;
  }
  parseBlockBody(node, allowDirectives, topLevel, end) {
    let body = node.body = [], directives = node.directives = [];
    return this.parseBlockOrModuleBlockBody(body, allowDirectives ? directives : void 0, topLevel, end);
  }
  parseBlockOrModuleBlockBody(body, directives, topLevel, end) {
    let hasStrictModeDirective = !1, parsedNonDirective = !1;
    for (; !this.match(end); ) {
      let stmt = topLevel ? this.parseModuleItem() : this.parseStatementListItem();
      if (directives && !parsedNonDirective) {
        if (this.isValidDirective(stmt)) {
          let directive = this.stmtToDirective(stmt);
          directives.push(directive), !hasStrictModeDirective && directive.value.value === "use strict" && (hasStrictModeDirective = !0, this.setStrict(!0));
          continue;
        }
        parsedNonDirective = !0, this.state.strictErrors.clear();
      }
      body.push(stmt);
    }
    return hasStrictModeDirective;
  }
  parseFor(node, init) {
    return node.init = init, this.semicolon(!1), node.test = this.match(9) ? null : this.parseExpression(), this.semicolon(!1), node.update = this.match(7) ? null : this.parseExpression(), this.expect(7), node.body = this.parseStatement(), this.scope.exit(), this.state.labels.pop(), this.finishNode(node, "ForStatement");
  }
  parseForX(node, init, awaitAt) {
    let isForIn = this.match(54);
    return this.next(), isForIn ? awaitAt !== null && this.unexpected(awaitAt) : node.await = awaitAt !== null, init.type === "VariableDeclaration" && init.declarations[0].init != null && (!isForIn || !this.options.annexB || this.state.strict || init.kind !== "var" || init.declarations[0].id.type !== "Identifier") && this.raise(Errors.ForInOfLoopInitializer, init, {
      type: isForIn ? "ForInStatement" : "ForOfStatement"
    }), init.type === "AssignmentPattern" && this.raise(Errors.InvalidLhs, init, {
      ancestor: {
        type: "ForStatement"
      }
    }), node.left = init, node.right = isForIn ? this.parseExpression() : this.parseMaybeAssignAllowIn(), this.expect(7), node.body = this.parseStatement(), this.scope.exit(), this.state.labels.pop(), this.finishNode(node, isForIn ? "ForInStatement" : "ForOfStatement");
  }
  parseVar(node, isFor, kind, allowMissingInitializer = !1) {
    let declarations = node.declarations = [];
    for (node.kind = kind; ; ) {
      let decl = this.startNode();
      if (this.parseVarId(decl, kind), decl.init = this.eat(25) ? isFor ? this.parseMaybeAssignDisallowIn() : this.parseMaybeAssignAllowIn() : null, decl.init === null && !allowMissingInitializer && !(isFor && declarations.length === 0 && (this.match(54) || this.isContextual(99))) && (decl.id.type !== "Identifier" ? this.raise(Errors.DeclarationMissingInitializer, this.state.lastTokEndLoc, {
        kind: "destructuring"
      }) : (kind === "const" || kind === "using" || kind === "await using") && this.raise(Errors.DeclarationMissingInitializer, this.state.lastTokEndLoc, {
        kind
      })), declarations.push(this.finishNode(decl, "VariableDeclarator")), !this.eat(8)) break;
    }
    return node;
  }
  parseVarId(decl, kind) {
    let id = this.parseBindingAtom();
    kind === "using" || kind === "await using" ? (id.type === "ArrayPattern" || id.type === "ObjectPattern") && this.raise(Errors.UsingDeclarationHasBindingPattern, id) : id.type === "VoidPattern" && this.raise(Errors.UnexpectedVoidPattern, id), this.checkLVal(id, {
      type: "VariableDeclarator"
    }, kind === "var" ? 5 : 8201), decl.id = id;
  }
  parseAsyncFunctionExpression(node) {
    return this.parseFunction(node, 8);
  }
  parseFunction(node, flags = 0) {
    let isDeclaration = !!(flags & 1), requireId = isDeclaration && !(flags & 4), isAsync = !!(flags & 8);
    return this.initFunction(node, isAsync), this.match(51) && (flags & 16 && this.raise(Errors.GeneratorInSingleStatementContext, this.state.startLoc), this.next(), node.generator = !0), isDeclaration && (node.id = this.parseFunctionId(requireId)), this.scope.enter(514), this.prodParam.enter(functionFlags(isAsync, node.generator)), !isDeclaration && tokenIsIdentifier(this.state.type) && (this.expressionScope.enter(sharedExpressionScope), node.id = this.parseFunctionId(), this.expressionScope.exit()), this.parseFunctionParams(node, !1), this.parseFunctionBodyAndFinish(node, isDeclaration ? "FunctionDeclaration" : "FunctionExpression"), this.prodParam.exit(), this.scope.exit(), isDeclaration && !(flags & 2) && this.registerFunctionStatementId(node), node;
  }
  parseFunctionId(requireId) {
    return requireId || tokenIsIdentifier(this.state.type) ? this.parseIdentifier() : null;
  }
  parseFunctionParams(node, isConstructor) {
    this.expect(6), this.expressionScope.enter(parameterDeclarationScope), node.params = this.parseBindingList(7, 41, 2 | (isConstructor ? 4 : 0)), this.expressionScope.exit();
  }
  registerFunctionStatementId(node) {
    node.id && this.scope.declareName(node.id.name, !this.options.annexB || this.state.strict || node.generator || node.async ? this.scope.treatFunctionsAsVar ? 5 : 8201 : 17, node.id.start);
  }
  parseClass(node, isStatement, optionalId) {
    this.next();
    let oldStrict = this.state.strict;
    return this.state.strict = !0, this.parseClassId(node, isStatement, optionalId), this.parseClassSuper(node), node.body = this.parseClassBody(!!node.superClass, oldStrict), this.finishNode(node, isStatement ? "ClassDeclaration" : "ClassExpression");
  }
  isClassProperty() {
    return this.match(25) || this.match(9) || this.match(4) || this.match(22) && this.hasPrecedingLineBreak();
  }
  isClassMethod() {
    return this.match(6);
  }
  nameIsConstructor(key) {
    return key.type === "Identifier" && key.name === "constructor" || key.type === "StringLiteral" && key.value === "constructor";
  }
  isNonstaticConstructor(method) {
    return !method.computed && !method.static && this.nameIsConstructor(method.key);
  }
  parseClassBody(hadSuperClass, oldStrict) {
    this.classScope.enter();
    let state = {
      hadConstructor: !1,
      hadSuperClass
    }, decorators = [], classBody = this.startNode();
    for (classBody.body = [], this.expect(2); !this.match(4); ) {
      if (this.eat(9)) {
        if (decorators.length > 0)
          throw this.raise(Errors.DecoratorSemicolon, this.state.lastTokEndLoc);
        continue;
      }
      if (this.match(22)) {
        decorators.push(this.parseDecorator());
        continue;
      }
      let member = this.startNode();
      decorators.length && (member.decorators = decorators, this.resetStartLocationFromNode(member, decorators[0]), decorators = []), this.parseClassMember(classBody, member, state);
    }
    if (this.state.strict = oldStrict, this.next(), decorators.length)
      throw this.raise(Errors.TrailingDecorator, this.state.startLoc);
    return this.classScope.exit(), this.finishNode(classBody, "ClassBody");
  }
  parseClassMemberFromModifier(classBody, member) {
    let key = this.parseIdentifier(!0);
    if (this.isClassMethod()) {
      let method = member;
      return method.kind = "method", method.computed = !1, method.key = key, method.static = !1, this.pushClassMethod(classBody, method, !1, !1, !1, !1), !0;
    } else if (this.isClassProperty()) {
      let prop = member;
      return prop.computed = !1, prop.key = key, prop.static = !1, classBody.body.push(this.parseClassProperty(prop)), !0;
    }
    return this.resetPreviousNodeTrailingComments(key), !1;
  }
  parseClassMember(classBody, member, state) {
    let isStatic = this.isContextual(103);
    if (isStatic) {
      if (this.parseClassMemberFromModifier(classBody, member))
        return;
      if (this.eat(2)) {
        this.parseClassStaticBlock(classBody, member);
        return;
      }
    }
    this.parseClassMemberWithIsStatic(classBody, member, state, isStatic);
  }
  parseClassMemberWithIsStatic(classBody, member, state, isStatic) {
    let publicMethod = member, privateMethod = member, publicProp = member, privateProp = member, accessorProp = member, method = publicMethod, publicMember = publicMethod;
    if (member.static = isStatic, this.parsePropertyNamePrefixOperator(member), this.eat(51)) {
      method.kind = "method";
      let isPrivateName = this.match(137);
      if (this.parseClassElementName(method), this.parsePostMemberNameModifiers(method), isPrivateName) {
        this.pushClassPrivateMethod(classBody, privateMethod, !0, !1);
        return;
      }
      this.isNonstaticConstructor(publicMethod) && this.raise(Errors.ConstructorIsGenerator, publicMethod.key), this.pushClassMethod(classBody, publicMethod, !0, !1, !1, !1);
      return;
    }
    let isContextual = !this.state.containsEsc && tokenIsIdentifier(this.state.type), key = this.parseClassElementName(member), maybeContextualKw = isContextual ? key.name : null, isPrivate = this.isPrivateName(key), maybeQuestionTokenStartLoc = this.state.startLoc;
    if (this.parsePostMemberNameModifiers(publicMember), this.isClassMethod()) {
      if (method.kind = "method", isPrivate) {
        this.pushClassPrivateMethod(classBody, privateMethod, !1, !1);
        return;
      }
      let isConstructor = this.isNonstaticConstructor(publicMethod), allowsDirectSuper = !1;
      isConstructor && (publicMethod.kind = "constructor", publicMethod.decorators && publicMethod.decorators.length > 0 && this.raise(Errors.DecoratorConstructor, member), state.hadConstructor && !this.hasPlugin("typescript") && this.raise(Errors.DuplicateConstructor, key), isConstructor && this.hasPlugin("typescript") && member.override && this.raise(Errors.OverrideOnConstructor, key), state.hadConstructor = !0, allowsDirectSuper = state.hadSuperClass), this.pushClassMethod(classBody, publicMethod, !1, !1, isConstructor, allowsDirectSuper);
    } else if (this.isClassProperty())
      isPrivate ? this.pushClassPrivateProperty(classBody, privateProp) : this.pushClassProperty(classBody, publicProp);
    else if (maybeContextualKw === "async" && !this.isLineTerminator()) {
      this.resetPreviousNodeTrailingComments(key);
      let isGenerator = this.eat(51);
      publicMember.optional && this.unexpected(maybeQuestionTokenStartLoc), method.kind = "method";
      let isPrivate2 = this.match(137);
      this.parseClassElementName(method), this.parsePostMemberNameModifiers(publicMember), isPrivate2 ? this.pushClassPrivateMethod(classBody, privateMethod, isGenerator, !0) : (this.isNonstaticConstructor(publicMethod) && this.raise(Errors.ConstructorIsAsync, publicMethod.key), this.pushClassMethod(classBody, publicMethod, isGenerator, !0, !1, !1));
    } else if ((maybeContextualKw === "get" || maybeContextualKw === "set") && !(this.match(51) && this.isLineTerminator())) {
      this.resetPreviousNodeTrailingComments(key), method.kind = maybeContextualKw;
      let isPrivate2 = this.match(137);
      this.parseClassElementName(publicMethod), isPrivate2 ? this.pushClassPrivateMethod(classBody, privateMethod, !1, !1) : (this.isNonstaticConstructor(publicMethod) && this.raise(Errors.ConstructorIsAccessor, publicMethod.key), this.pushClassMethod(classBody, publicMethod, !1, !1, !1, !1)), this.checkGetterSetterParams(publicMethod);
    } else if (maybeContextualKw === "accessor" && !this.isLineTerminator()) {
      this.expectPlugin("decoratorAutoAccessors"), this.resetPreviousNodeTrailingComments(key);
      let isPrivate2 = this.match(137);
      this.parseClassElementName(publicProp), this.pushClassAccessorProperty(classBody, accessorProp, isPrivate2);
    } else this.isLineTerminator() ? isPrivate ? this.pushClassPrivateProperty(classBody, privateProp) : this.pushClassProperty(classBody, publicProp) : this.unexpected();
  }
  parseClassElementName(member) {
    let {
      type,
      value
    } = this.state;
    if ((type === 131 || type === 133) && member.static && value === "prototype" && this.raise(Errors.StaticPrototype, this.state.startLoc), type === 137) {
      value === "constructor" && this.raise(Errors.ConstructorClassPrivateField, this.state.startLoc);
      let key = this.parsePrivateName();
      return member.key = key, key;
    }
    return this.parsePropertyName(member), member.key;
  }
  parseClassStaticBlock(classBody, member) {
    this.scope.enter(720);
    let oldLabels = this.state.labels;
    this.state.labels = [], this.prodParam.enter(0);
    let body = member.body = [];
    this.parseBlockOrModuleBlockBody(body, void 0, !1, 4), this.next(), this.prodParam.exit(), this.scope.exit(), this.state.labels = oldLabels, classBody.body.push(this.finishNode(member, "StaticBlock")), member.decorators?.length && this.raise(Errors.DecoratorStaticBlock, member);
  }
  pushClassProperty(classBody, prop) {
    !prop.computed && this.nameIsConstructor(prop.key) && this.raise(Errors.ConstructorClassField, prop.key), classBody.body.push(this.parseClassProperty(prop));
  }
  pushClassPrivateProperty(classBody, prop) {
    let node = this.parseClassPrivateProperty(prop);
    classBody.body.push(node), this.classScope.declarePrivateName(this.getPrivateNameSV(node.key), 0, node.key.start);
  }
  pushClassAccessorProperty(classBody, prop, isPrivate) {
    !isPrivate && !prop.computed && this.nameIsConstructor(prop.key) && this.raise(Errors.ConstructorClassField, prop.key);
    let node = this.parseClassAccessorProperty(prop);
    classBody.body.push(node), isPrivate && this.classScope.declarePrivateName(this.getPrivateNameSV(node.key), 0, node.key.start);
  }
  pushClassMethod(classBody, method, isGenerator, isAsync, isConstructor, allowsDirectSuper) {
    classBody.body.push(this.parseMethod(method, isGenerator, isAsync, isConstructor, allowsDirectSuper, "ClassMethod", !0));
  }
  pushClassPrivateMethod(classBody, method, isGenerator, isAsync) {
    let node = this.parseMethod(method, isGenerator, isAsync, !1, !1, "ClassPrivateMethod", !0);
    classBody.body.push(node);
    let kind = node.kind === "get" ? node.static ? 6 : 2 : node.kind === "set" ? node.static ? 5 : 1 : 0;
    this.declareClassPrivateMethodInScope(node, kind);
  }
  declareClassPrivateMethodInScope(node, kind) {
    this.classScope.declarePrivateName(this.getPrivateNameSV(node.key), kind, node.key.start);
  }
  parsePostMemberNameModifiers(methodOrProp) {
  }
  parseClassPrivateProperty(node) {
    return this.parseInitializer(node), this.semicolon(), this.finishNode(node, "ClassPrivateProperty");
  }
  parseClassProperty(node) {
    return this.parseInitializer(node), this.semicolon(), this.finishNode(node, "ClassProperty");
  }
  parseClassAccessorProperty(node) {
    return this.parseInitializer(node), this.semicolon(), this.finishNode(node, "ClassAccessorProperty");
  }
  parseInitializer(node) {
    this.scope.enter(592), this.expressionScope.enter(sharedExpressionScope), this.prodParam.enter(0), node.value = this.eat(25) ? this.parseMaybeAssignAllowIn() : null, this.expressionScope.exit(), this.prodParam.exit(), this.scope.exit();
  }
  parseClassId(node, isStatement, optionalId, bindingType = 8331) {
    if (tokenIsIdentifier(this.state.type))
      node.id = this.parseIdentifier(), this.checkStrictBindReservedWord(node.id, bindingType), isStatement && this.declareNameFromIdentifier(node.id, bindingType);
    else if (optionalId || !isStatement)
      node.id = null;
    else
      throw this.raise(Errors.MissingClassName, this.state.startLoc);
  }
  parseClassSuper(node) {
    this.eat(77) ? (this.state.canStartArrow = !1, this.classHeritageStart = this.state.start, node.superClass = this.parseExprSubscripts()) : node.superClass = null;
  }
  parseStructDeclaration(node, optionalId) {
    this.next();
    let oldStrict = this.state.strict;
    return this.state.strict = !0, this.parseClassId(node, !0, optionalId), this.parseClassSuper(node), node.body = this.parseStructBody(!!node.superClass, oldStrict), this.finishNode(node, "StructDeclaration");
  }
  parseStructBody(hadSuperClass, oldStrict) {
    this.classScope.enter();
    let state = {
      hadConstructor: !1,
      hadSuperClass
    }, structBody = this.startNode();
    for (structBody.body = [], this.expect(2); !this.match(4); ) {
      if (this.eat(9))
        continue;
      let member = this.startNode();
      this.parseClassMember(structBody, member, state);
    }
    return this.state.strict = oldStrict, this.next(), this.classScope.exit(), this.finishNode(structBody, "StructBody");
  }
  parseExport(node, decorators) {
    let maybeDefaultIdentifier = this.parseMaybeImportPhase(node, !0), hasDefault = this.maybeParseExportDefaultSpecifier(node, maybeDefaultIdentifier), parseAfterDefault = !hasDefault || this.eat(8), hasStar = parseAfterDefault && this.eatExportStar(node), hasNamespace = hasStar && this.maybeParseExportNamespaceSpecifier(node), parseAfterNamespace = parseAfterDefault && !hasNamespace;
    if (hasStar && !hasNamespace) {
      if (hasDefault && this.unexpected(), decorators)
        throw this.raise(Errors.UnsupportedDecoratorExport, node);
      return node.phase === "defer" && this.raise(Errors.DeferExportInvalidAll, node), this.parseExportFrom(node, !0), this.sawUnambiguousESM = !0, this.finishNode(node, "ExportAllDeclaration");
    }
    let hasSpecifiers = parseAfterNamespace && this.maybeParseExportNamedSpecifiers(node), isFromRequired = hasDefault || hasStar || node.phase === "defer" || hasSpecifiers && node.specifiers[0]?.type === "ExportNamespaceSpecifier";
    hasDefault && parseAfterDefault && !hasStar && !hasSpecifiers && this.unexpected(null, 2);
    let hasDeclaration;
    if (isFromRequired || hasSpecifiers) {
      if (hasDeclaration = !1, decorators)
        throw this.raise(Errors.UnsupportedDecoratorExport, node);
      this.parseExportFrom(node, isFromRequired);
    } else
      hasDeclaration = this.maybeParseExportDeclaration(node);
    if (isFromRequired || hasSpecifiers || hasDeclaration) {
      let node2 = node;
      if (this.checkNamedExport(node2, !!node2.source), node2.declaration?.type === "ClassDeclaration")
        this.maybeTakeDecorators(decorators, node2.declaration, node2);
      else if (decorators)
        throw this.raise(Errors.UnsupportedDecoratorExport, node);
      return this.hasPlugin("deferredReexports") && (node2.phase ??= null), this.sawUnambiguousESM = !0, this.finishNode(node2, "ExportNamedDeclaration");
    }
    if (this.eat(61)) {
      let node2 = node, decl = this.parseExportDefaultExpression();
      if (node2.declaration = decl, decl.type === "ClassDeclaration")
        this.maybeTakeDecorators(decorators, decl, node2);
      else if (decorators)
        throw this.raise(Errors.UnsupportedDecoratorExport, node);
      return this.checkDuplicateExports(node, "default"), this.hasPlugin("exportDefaultFrom") && decl.type === "Identifier" && decl.name === "from" && decl.end - decl.start === 4 && !decl.extra?.parenthesized && this.raise(Errors.ExportDefaultFromAsIdentifier, decl), this.sawUnambiguousESM = !0, this.finishNode(node2, "ExportDefaultDeclaration");
    }
    throw this.unexpected(null, 2);
  }
  eatExportStar(_) {
    return this.eat(51);
  }
  maybeParseExportDefaultSpecifier(node, maybeDefaultIdentifier) {
    if (maybeDefaultIdentifier || this.isExportDefaultSpecifier()) {
      this.expectPlugin("exportDefaultFrom", maybeDefaultIdentifier?.start);
      let id = maybeDefaultIdentifier || this.parseIdentifier(!0), specifier = this.startNodeAtNode(id);
      return specifier.exported = id, node.specifiers = [this.finishNode(specifier, "ExportDefaultSpecifier")], !0;
    }
    return !1;
  }
  maybeParseExportNamespaceSpecifier(node) {
    if (this.isContextual(90)) {
      node.specifiers ??= [];
      let specifier = this.startNodeAt(this.state.lastTokStartLoc);
      return this.next(), specifier.exported = this.parseModuleExportName(), node.specifiers.push(this.finishNode(specifier, "ExportNamespaceSpecifier")), !0;
    }
    return !1;
  }
  maybeParseExportNamedSpecifiers(node) {
    if (this.match(2)) {
      let node2 = node;
      node2.specifiers || (node2.specifiers = []);
      let isTypeExport = node2.exportKind === "type", startLoc = this.state.startLoc;
      this.setLoc(startLoc);
      let specifiers2 = this.parseExportSpecifiers(isTypeExport);
      if (this.isContextual(90) && !this.hasPrecedingLineBreak()) {
        this.expectPlugin("namespaceImportFilter");
        let specifier = this.startNodeAt(startLoc);
        specifier.exportsFilter = this.toNamespaceExportsFilter(specifiers2), this.next(), specifier.exported = this.parseModuleExportName(), node2.specifiers.push(this.finishNode(specifier, "ExportNamespaceSpecifier"));
      } else
        node2.specifiers.push(...specifiers2);
      return node2.source = null, node2.attributes = [], node2.declaration = null, !0;
    }
    return !1;
  }
  maybeParseExportDeclaration(node) {
    return this.shouldParseExportDeclaration() ? (node.specifiers = [], node.source = null, node.attributes = [], node.declaration = this.parseExportDeclaration(node), !0) : !1;
  }
  isAsyncFunction() {
    if (!this.isContextual(92)) return !1;
    let next = this.nextTokenInLineStart();
    return this.isUnparsedContextual(next, "function");
  }
  parseExportDefaultExpression() {
    let expr = this.startNode();
    if (this.match(64))
      return this.next(), this.parseFunction(expr, 5);
    if (this.isAsyncFunction())
      return this.next(), this.next(), this.parseFunction(expr, 13);
    if (this.match(76))
      return this.parseClass(expr, !0, !0);
    if (this.isContextual(104)) {
      let next = this.nextTokenInLineStart(), nextCh = this.codePointAtPos(next);
      if (nextCh === 123 || this.chStartsBindingIdentifier(nextCh, next))
        return this.expectPlugin("structs"), this.parseStructDeclaration(expr, !0);
    }
    if (this.match(22))
      return this.parseClass(this.maybeTakeDecorators(this.parseDecorators(!1), this.startNode()), !0, !0);
    if (this.match(71) || this.match(70) || this.isLet() && !this.isReservedWordOnNewLineAfterLet(this.nextTokenStart()) || this.isUsing() || this.isAwaitUsing())
      throw this.raise(Errors.UnsupportedDefaultExport, this.state.startLoc);
    let res = this.parseMaybeAssignAllowIn();
    return this.semicolon(), res;
  }
  parseExportDeclaration(node) {
    return this.match(76) ? this.parseClass(this.startNode(), !0, !1) : this.isContextual(104) && this.nextTokenIsIdentifierOnSameLine() ? (this.expectPlugin("structs"), this.parseStructDeclaration(this.startNode(), !1)) : this.isContextual(97) ? this.parseVarStatement(this.startNode(), "let") : this.parseStatementListItem();
  }
  isExportDefaultSpecifier() {
    let {
      type
    } = this.state;
    if (tokenIsIdentifier(type)) {
      if (type === 92 && !this.state.containsEsc || type === 97)
        return !1;
      if ((type === 129 || type === 128 || type === 104) && !this.state.containsEsc) {
        let next2 = this.nextTokenStart(), nextChar = this.input.charCodeAt(next2);
        if (nextChar === 123 || this.chStartsBindingIdentifier(nextChar, next2) && !this.isUnparsedContextual(next2, "from"))
          return type !== 104 && this.expectOnePlugin(["flow", "typescript"]), !1;
      }
    } else if (!this.match(61))
      return !1;
    let next = this.nextTokenStart(), hasFrom = this.isUnparsedContextual(next, "from");
    if (this.input.charCodeAt(next) === 44 || tokenIsIdentifier(this.state.type) && hasFrom)
      return !0;
    if (this.match(61) && hasFrom) {
      let nextAfterFrom = this.input.charCodeAt(this.hasPlugin("exportDefaultFrom") ? this.nextTokenStartSince(next + 4) : this.nextTokenInLineStartSince(next + 4));
      return nextAfterFrom === 34 || nextAfterFrom === 39;
    }
    return !1;
  }
  parseExportFrom(node, expect) {
    this.eatContextual(95) ? (node.source = this.parseImportSource(), this.maybeParseImportAttributes(node)) : expect && this.unexpected(null, 95), this.semicolon();
  }
  shouldParseExportDeclaration() {
    let {
      type
    } = this.state;
    return type === 22 && (this.expectOnePlugin(["decorators", "decorators-legacy"]), this.hasPlugin("decorators")) ? !0 : this.isUsing() ? (this.raise(Errors.UsingDeclarationExport, this.state.startLoc), !0) : this.isAwaitUsing() ? (this.raise(Errors.UsingDeclarationExport, this.state.startLoc), !0) : type === 70 || type === 71 || type === 64 || type === 76 || this.isLet() || this.isAsyncFunction() || this.isContextual(104) && this.nextTokenIsIdentifierOnSameLine();
  }
  checkNamedExport(node, isFrom) {
    if (node.specifiers?.length)
      for (let specifier of node.specifiers) {
        let {
          exported
        } = specifier, exportName = exported.type === "Identifier" ? exported.name : exported.value;
        if (this.checkDuplicateExports(specifier, exportName), !isFrom && specifier.type === "ExportSpecifier") {
          let {
            local
          } = specifier;
          local.type !== "Identifier" ? this.raise(Errors.ExportBindingIsString, specifier, {
            localName: local.value,
            exportName,
            typeModifierIn: node.exportKind === "type" ? "declaration" : specifier.exportKind === "type" ? "specifier" : void 0
          }) : (this.checkReservedWord(local.name, local.start, !0, !1), this.scope.checkLocalExport(local));
        }
      }
    else if (node.declaration) {
      let decl = node.declaration;
      if (decl.type === "FunctionDeclaration" || decl.type === "ClassDeclaration" || decl.type === "StructDeclaration") {
        let {
          id
        } = decl;
        if (!id) throw new Error("Assertion failure");
        this.checkDuplicateExports(node, id.name);
      } else if (decl.type === "VariableDeclaration")
        for (let declaration of decl.declarations)
          this.checkDeclaration(declaration.id);
    }
  }
  checkDeclaration(node) {
    if (node.type === "Identifier")
      this.checkDuplicateExports(node, node.name);
    else if (node.type === "ObjectPattern")
      for (let prop of node.properties)
        this.checkDeclaration(prop);
    else if (node.type === "ArrayPattern")
      for (let elem of node.elements)
        elem && this.checkDeclaration(elem);
    else node.type === "ObjectProperty" ? this.checkDeclaration(node.value) : node.type === "RestElement" ? this.checkDeclaration(node.argument) : node.type === "AssignmentPattern" && this.checkDeclaration(node.left);
  }
  checkDuplicateExports(node, exportName) {
    this.exportedIdentifiers.has(exportName) && (exportName === "default" ? this.raise(Errors.DuplicateDefaultExport, node) : this.raise(Errors.DuplicateExport, node, {
      exportName
    })), this.exportedIdentifiers.add(exportName);
  }
  parseExportSpecifiers(isInTypeExport) {
    let nodes = [], first = !0;
    for (this.expect(2); !this.eat(4); ) {
      if (first)
        first = !1;
      else if (this.expect(8), this.eat(4)) break;
      let isMaybeTypeOnly = this.isContextual(129), isString = this.match(133), node = this.startNode();
      node.local = this.parseModuleExportName(), nodes.push(this.parseExportSpecifier(node, isString, isInTypeExport, isMaybeTypeOnly));
    }
    return nodes;
  }
  parseExportSpecifier(node, isString, isInTypeExport, isMaybeTypeOnly) {
    return this.eatContextual(90) ? node.exported = this.parseModuleExportName() : isString ? node.exported = this.cloneStringLiteral(node.local) : node.exported || (node.exported = this.cloneIdentifier(node.local)), this.finishNode(node, "ExportSpecifier");
  }
  parseModuleExportName() {
    if (this.match(133)) {
      let result = this.parseStringLiteral(this.state.value), surrogate = loneSurrogate.exec(result.value);
      return surrogate && this.raise(Errors.ModuleExportNameHasLoneSurrogate, result, {
        surrogateCharCode: surrogate[0].charCodeAt(0)
      }), result;
    }
    return this.parseIdentifier(!0);
  }
  toNamespaceExportsFilter(specifiers2) {
    let seen = /* @__PURE__ */ new Set();
    return specifiers2.map((specifier) => {
      let name, alias, kind;
      specifier.type === "ImportSpecifier" ? {
        imported: name,
        local: alias,
        importKind: kind
      } = specifier : {
        local: name,
        exported: alias,
        exportKind: kind
      } = specifier;
      let nameString = name.type === "Identifier" ? name.name : this.isStringModuleExportName(name) ? name.value : null;
      nameString !== null && (seen.has(nameString) && this.raise(Errors.FilteredNamespaceDuplicateName, name, {
        name: nameString
      }), seen.add(nameString));
      let invalid = !1;
      return alias.start !== name.start && (this.raise(Errors.FilteredNamespaceRename, alias), invalid = !0), (kind === "type" || kind === "typeof") && (this.raise(Errors.FilteredNamespaceTypeModifier, specifier), invalid = !0), invalid ? specifier : (this.replaceNodeInPendingComments(specifier, name), name);
    });
  }
  checkImportPhase(node) {
    if (node.phase == null)
      return;
    let {
      specifiers: specifiers2
    } = node, singleBindingType = specifiers2.length === 1 ? specifiers2[0].type : null;
    node.phase === "source" ? singleBindingType !== "ImportDefaultSpecifier" && this.raise(Errors.SourcePhaseImportRequiresDefault, node) : node.phase === "defer" && singleBindingType !== "ImportNamespaceSpecifier" && this.raise(Errors.DeferImportRequiresNamespace, node);
  }
  isPotentialImportPhase(isExport) {
    if (isExport) {
      if (!this.isContextual(94)) return !1;
      let ch = this.lookaheadCharCode();
      return ch === 123 || ch === 42;
    }
    return this.isContextual(102) || this.isContextual(94);
  }
  applyImportPhase(node, isExport, phase, loc) {
    if (isExport) {
      phase === "defer" && (this.expectPlugin("deferredReexports", loc), node.phase = "defer");
      return;
    }
    phase === "source" ? (this.expectPlugin("sourcePhaseImports", loc), node.phase = "source") : phase === "defer" ? (this.expectPlugin("deferredImportEvaluation", loc), node.phase = "defer") : (this.hasPlugin("sourcePhaseImports") || this.hasPlugin("deferredImportEvaluation")) && (node.phase = null);
  }
  parseMaybeImportPhase(node, isExport) {
    if (!this.isPotentialImportPhase(isExport))
      return this.applyImportPhase(node, isExport, null), null;
    let phaseIdentifier = this.startNode(), phaseIdentifierName = this.parseIdentifierName(!0), {
      type
    } = this.state;
    return (tokenIsKeywordOrIdentifier(type) ? type !== 95 || this.lookaheadCharCode() === 102 : type !== 8) ? (this.applyImportPhase(node, isExport, phaseIdentifierName, phaseIdentifier.start), null) : (this.applyImportPhase(node, isExport, null), this.createIdentifier(phaseIdentifier, phaseIdentifierName));
  }
  isPrecedingIdImportPhase(phase) {
    let {
      type
    } = this.state;
    return tokenIsIdentifier(type) ? type !== 95 || this.lookaheadCharCode() === 102 : type !== 8;
  }
  parseImport(node) {
    return this.match(133) ? this.parseImportSourceAndAttributes(node) : this.parseImportSpecifiersAndAfter(node, this.parseMaybeImportPhase(node, !1));
  }
  parseImportSpecifiersAndAfter(node, maybeDefaultIdentifier) {
    node.specifiers = [];
    let parseNext = !this.maybeParseDefaultImportSpecifier(node, maybeDefaultIdentifier) || this.eat(8), hasStar = parseNext && this.maybeParseStarImportSpecifier(node);
    return parseNext && !hasStar && this.parseNamedOrFilteredImportSpecifiers(node), this.expectContextual(95), this.parseImportSourceAndAttributes(node);
  }
  parseImportSourceAndAttributes(node) {
    return node.specifiers ??= [], node.source = this.parseImportSource(), this.maybeParseImportAttributes(node), this.checkImportPhase(node), this.semicolon(), this.sawUnambiguousESM = !0, this.finishNode(node, "ImportDeclaration");
  }
  parseImportSource() {
    return this.match(133) || this.unexpected(), this.parseExprAtom();
  }
  parseImportSpecifierLocal(node, specifier, type) {
    specifier.local = this.parseIdentifier(), node.specifiers.push(this.finishImportSpecifier(specifier, type));
  }
  finishImportSpecifier(specifier, type) {
    return this.checkLVal(specifier.local, {
      type
    }, 8201), this.finishNode(specifier, type);
  }
  parseImportAttributes() {
    this.expect(2);
    let attrs = [], attrNames = /* @__PURE__ */ new Set();
    do {
      if (this.match(4))
        break;
      let node = this.startNode(), keyName = this.state.value;
      if (attrNames.has(keyName) && this.raise(Errors.ModuleAttributesWithDuplicateKeys, this.state.startLoc, {
        key: keyName
      }), attrNames.add(keyName), this.match(133) ? node.key = this.parseStringLiteral(keyName) : node.key = this.parseIdentifier(!0), this.expect(10), !this.match(133))
        throw this.raise(Errors.ModuleAttributeInvalidValue, this.state.startLoc);
      node.value = this.parseStringLiteral(this.state.value), attrs.push(this.finishNode(node, "ImportAttribute"));
    } while (this.eat(8));
    return this.expect(4), attrs;
  }
  maybeParseImportAttributes(node) {
    let attributes;
    if (this.match(72)) {
      if (this.hasPrecedingLineBreak() && this.lookaheadCharCode() === 40)
        return;
      this.next(), attributes = this.parseImportAttributes();
    } else
      attributes = [];
    node.attributes = attributes;
  }
  maybeParseDefaultImportSpecifier(node, maybeDefaultIdentifier) {
    if (maybeDefaultIdentifier) {
      let specifier = this.startNodeAtNode(maybeDefaultIdentifier);
      return specifier.local = maybeDefaultIdentifier, node.specifiers.push(this.finishImportSpecifier(specifier, "ImportDefaultSpecifier")), !0;
    } else if (tokenIsKeywordOrIdentifier(this.state.type))
      return this.parseImportSpecifierLocal(node, this.startNode(), "ImportDefaultSpecifier"), !0;
    return !1;
  }
  maybeParseStarImportSpecifier(node) {
    if (this.match(51)) {
      let specifier = this.startNode();
      return this.next(), this.expectContextual(90), this.parseImportSpecifierLocal(node, specifier, "ImportNamespaceSpecifier"), !0;
    }
    return !1;
  }
  parseNamedOrFilteredImportSpecifiers(node) {
    let startLoc = this.state.startLoc;
    this.setLoc(startLoc);
    let specifiersStart = node.specifiers.length;
    if (this.parseNamedImportSpecifiers(node), this.isContextual(90)) {
      this.expectPlugin("namespaceImportFilter");
      let specifier = this.startNodeAt(startLoc);
      specifier.exportsFilter = this.toNamespaceExportsFilter(node.specifiers.splice(specifiersStart)), this.next(), this.parseImportSpecifierLocal(node, specifier, "ImportNamespaceSpecifier");
      return;
    }
    let isInTypeOnlyImport = node.importKind === "type" || node.importKind === "typeof";
    for (let i = specifiersStart; i < node.specifiers.length; i++)
      this.checkImportSpecifier(node.specifiers[i], isInTypeOnlyImport);
  }
  parseNamedImportSpecifiers(node) {
    let first = !0;
    for (this.expect(2); !this.eat(4); ) {
      if (first)
        first = !1;
      else {
        if (this.eat(10))
          throw this.raise(Errors.DestructureNamedImport, this.state.startLoc);
        if (this.expect(8), this.eat(4)) break;
      }
      let specifier = this.startNode(), importedIsString = this.match(133), isMaybeTypeOnly = this.isContextual(129);
      specifier.imported = this.parseModuleExportName();
      let importSpecifier = this.parseImportSpecifier(specifier, importedIsString, node.importKind === "type" || node.importKind === "typeof", isMaybeTypeOnly);
      node.specifiers.push(importSpecifier);
    }
  }
  parseImportSpecifier(specifier, importedIsString, isInTypeOnlyImport, isMaybeTypeOnly) {
    return this.eatContextual(90) ? specifier.local = this.parseIdentifier() : specifier.local ??= this.cloneIdentifier(specifier.imported), this.finishNode(specifier, "ImportSpecifier");
  }
  checkImportSpecifier(specifier, isInTypeOnlyImport, bindingType = 8201, checkReservedWord = !0) {
    let {
      imported,
      local
    } = specifier;
    if (this.isStringModuleExportName(local))
      throw this.raise(Errors.ImportBindingIsString, specifier, {
        importName: imported.value
      });
    checkReservedWord && local.start === imported.start && this.checkReservedWord(local.name, local.start, !0, !0), this.checkLVal(local, {
      type: "ImportSpecifier"
    }, bindingType);
  }
  isStringModuleExportName(node) {
    return node.type === "StringLiteral" || node.type === "Literal";
  }
  isThisParam(param) {
    return param.type === "Identifier" && param.name === "this";
  }
}, keywordAndTSRelationalOperator = /in(?:stanceof)?|as|satisfies/y;
function nonNull(x) {
  if (x == null)
    throw new Error(`Unexpected ${x} value.`);
  return x;
}
function assert(x) {
  if (!x)
    throw new Error("Assert fail");
}
var TSErrorTemplates = {
  AbstractMethodHasImplementation: ({
    methodName
  }) => `Method '${methodName}' cannot have an implementation because it is marked abstract.`,
  AbstractPropertyHasInitializer: ({
    propertyName
  }) => `Property '${propertyName}' cannot have an initializer because it is marked abstract.`,
  AccessorCannotBeOptional: "An 'accessor' property cannot be declared optional.",
  AccessorCannotDeclareThisParameter: "'get' and 'set' accessors cannot declare 'this' parameters.",
  AccessorCannotHaveTypeParameters: "An accessor cannot have type parameters.",
  ClassMethodHasDeclare: "Class methods cannot have the 'declare' modifier.",
  ClassMethodHasReadonly: "Class methods cannot have the 'readonly' modifier.",
  ConstInitializerMustBeStringOrNumericLiteralOrLiteralEnumReference: "A 'const' initializer in an ambient context must be a string or numeric literal or literal enum reference.",
  ConstructorHasTypeParameters: "Type parameters cannot appear on a constructor declaration.",
  DeclaratorDefiniteAssertionRequiresTypeAnnotation: "Declarations with definite assignment assertions must also have type annotations.",
  DeclaratorDefiniteAssertionWithInitializer: "Declarations with initializers cannot also have definite assignment assertions.",
  DeclareAccessor: ({
    kind
  }) => `'declare' is not allowed in ${kind}ters.`,
  DeclareClassFieldHasInitializer: "Initializers are not allowed in ambient contexts.",
  DeclareFunctionHasImplementation: "An implementation cannot be declared in ambient contexts.",
  DecoratorAbstractMethod: ({
    kind
  }) => `Decorators can't be used with ${kind.startsWith("a") ? "an" : "a"} ${kind}.`,
  DuplicateAccessibilityModifier: ({
    modifier
  }) => `Accessibility modifier already seen: '${modifier}'.`,
  DuplicateModifier: ({
    modifier
  }) => `Duplicate modifier: '${modifier}'.`,
  EmptyHeritageClauseType: ({
    token
  }) => `'${token}' list cannot be empty.`,
  EmptyNamespaceName: "Namespace must be given a name.",
  EmptyTypeArguments: "Type argument list cannot be empty.",
  EmptyTypeParameters: "Type parameter list cannot be empty.",
  ExpectedAmbientAfterExportDeclare: "'export declare' must be followed by an ambient declaration.",
  ExportAssignmentInTSNamespace: "An export assignment cannot be used in a namespace.",
  ExportInTSNamespace: "Export declarations are not permitted in a namespace.",
  ImportAliasHasImportType: "An import alias can not use 'import type'.",
  ImportInTSNamespace: "Import declarations in a namespace cannot reference a module.",
  IncompatibleModifiers: ({
    modifiers
  }) => `'${modifiers[0]}' modifier cannot be used with '${modifiers[1]}' modifier.`,
  IndexSignatureHasAbstract: "Index signatures cannot have the 'abstract' modifier.",
  IndexSignatureHasAccessibility: ({
    modifier
  }) => `Index signatures cannot have an accessibility modifier ('${modifier}').`,
  IndexSignatureHasDeclare: "Index signatures cannot have the 'declare' modifier.",
  IndexSignatureHasOverride: "'override' modifier cannot appear on an index signature.",
  IndexSignatureHasStatic: "Index signatures cannot have the 'static' modifier.",
  InitializerNotAllowedInAmbientContext: "Initializers are not allowed in ambient contexts.",
  InlineModuleDeclarationMustUseString: "`module ... {}` declarations must have a string name. Use `namespace ... {}` instead.",
  InvalidHeritageClauseType: ({
    token
  }) => `'${token}' list can only include identifiers or qualified-names with optional type arguments.`,
  InvalidModifierOnAwaitUsingDeclaration: (modifier) => `'${modifier}' modifier cannot appear on an await using declaration.`,
  InvalidModifierOnTypeMember: ({
    modifier
  }) => `'${modifier}' modifier cannot appear on a type member.`,
  InvalidModifierOnTypeParameter: ({
    modifier
  }) => `'${modifier}' modifier cannot appear on a type parameter.`,
  InvalidModifierOnTypeParameterPositions: ({
    modifier
  }) => `'${modifier}' modifier can only appear on a type parameter of a class, interface or type alias.`,
  InvalidModifierOnUsingDeclaration: (modifier) => `'${modifier}' modifier cannot appear on a using declaration.`,
  InvalidModifiersOrder: ({
    orderedModifiers
  }) => `'${orderedModifiers[0]}' modifier must precede '${orderedModifiers[1]}' modifier.`,
  InvalidNamespaceName: (value) => `Namespace name cannot be '${value}'.`,
  InvalidPropertyAccessAfterInstantiationExpression: "Invalid property access after an instantiation expression. You can either wrap the instantiation expression in parentheses, or delete the type arguments.",
  InvalidTupleMemberLabel: "Tuple members must be labeled with a simple identifier.",
  MissingInterfaceName: "'interface' declarations must be followed by an identifier.",
  NamespaceExportInTSNamespace: "Global module exports may only appear at top level.",
  NonAbstractClassHasAbstractMethod: "Abstract methods can only appear within an abstract class.",
  NonClassMethodPropertyHasAbstractModifier: "'abstract' modifier can only appear on a class, method, or property declaration.",
  OptionalTypeBeforeRequired: "A required element cannot follow an optional element.",
  OverrideNotInSubClass: "This member cannot have an 'override' modifier because its containing class does not extend another class.",
  PatternIsOptional: "A binding pattern parameter cannot be optional in an implementation signature.",
  PrivateElementHasAbstract: "Private elements cannot have the 'abstract' modifier.",
  PrivateElementHasAccessibility: ({
    modifier
  }) => `Private elements cannot have an accessibility modifier ('${modifier}').`,
  ReadonlyForMethodSignature: "'readonly' modifier can only appear on a property declaration or index signature.",
  ReservedArrowTypeParam: "This syntax is reserved in files with the .mts or .cts extension. Add a trailing comma, as in `<T,>() => ...`.",
  ReservedTypeAssertion: "This syntax is reserved in files with the .mts or .cts extension. Use an `as` expression instead.",
  SetAccessorCannotHaveOptionalParameter: "A 'set' accessor cannot have an optional parameter.",
  SetAccessorCannotHaveRestParameter: "A 'set' accessor cannot have rest parameter.",
  SetAccessorCannotHaveReturnType: "A 'set' accessor cannot have a return type annotation.",
  SingleTypeParameterWithoutTrailingComma: ({
    typeParameterName
  }) => `Single type parameter ${typeParameterName} should have a trailing comma. Example usage: <${typeParameterName},>.`,
  StaticBlockCannotHaveModifier: "Static class blocks cannot have any modifier.",
  TupleOptionalAfterType: "A labeled tuple optional element must be declared using a question mark after the name and before the colon (`name?: type`), rather than after the type (`name: type?`).",
  TypeAnnotationAfterAssign: "Type annotations must come before default assignments, e.g. instead of `age = 25: number` use `age: number = 25`.",
  TypeImportCannotSpecifyDefaultAndNamed: "A type-only import can specify a default import or named bindings, but not both.",
  TypeModifierIsUsedInTypeExports: "The 'type' modifier cannot be used on a named export when 'export type' is used on its export statement.",
  TypeModifierIsUsedInTypeImports: "The 'type' modifier cannot be used on a named import when 'import type' is used on its import statement.",
  UnexpectedParameterInitializer: "A parameter initializer is only allowed in a function or constructor implementation.",
  UnexpectedParameterModifier: "A parameter property is only allowed in a constructor implementation.",
  UnexpectedReadonly: "'readonly' type modifier is only permitted on array and tuple literal types.",
  UnexpectedTypeAnnotation: "Did not expect a type annotation here.",
  UnexpectedTypeCastInParameter: "Unexpected type cast in parameter position.",
  UnexpectedTypeDeclaration: (type) => `'${type}' declarations can only be declared inside a block.`,
  UnsupportedImportTypeArgument: "Argument in a type import must be a string literal.",
  UnsupportedParameterPropertyKind: "A parameter property may not be declared using a binding pattern.",
  UnsupportedSignatureParameterKind: ({
    type
  }) => `Name in a signature must be an Identifier, ObjectPattern or ArrayPattern, instead got ${type}.`,
  UsingDeclarationInAmbientContext: (kind) => `'${kind}' declarations are not allowed in ambient contexts.`
}, TSErrors = ParseErrorEnum`typescript`(TSErrorTemplates);
function keywordTypeFromName(value) {
  switch (value) {
    case "any":
      return "TSAnyKeyword";
    case "boolean":
      return "TSBooleanKeyword";
    case "bigint":
      return "TSBigIntKeyword";
    case "never":
      return "TSNeverKeyword";
    case "number":
      return "TSNumberKeyword";
    case "object":
      return "TSObjectKeyword";
    case "string":
      return "TSStringKeyword";
    case "symbol":
      return "TSSymbolKeyword";
    case "undefined":
      return "TSUndefinedKeyword";
    case "unknown":
      return "TSUnknownKeyword";
    default:
      return;
  }
}
function tsIsAccessModifier(modifier) {
  return modifier === "private" || modifier === "public" || modifier === "protected";
}
function tsIsVarianceAnnotations(modifier) {
  return modifier === "in" || modifier === "out";
}
function tsTokenCanFollowModifier(type) {
  return type === 0 || type === 2 || type === 51 || type === 17 || type === 137 || tokenIsLiteralPropertyName(type);
}
function tsIsEntityName(node) {
  if (node.extra?.parenthesized)
    return !1;
  switch (node.type) {
    case "Identifier":
      return !0;
    case "MemberExpression":
      return !node.computed && tsIsEntityName(node.object);
    case "TSInstantiationExpression":
      return tsIsEntityName(node.expression);
    default:
      return !1;
  }
}
function tsIsTypeCast(node) {
  switch (node.type) {
    case "TSAsExpression":
    case "TSSatisfiesExpression":
    case "TSNonNullExpression":
    case "TSTypeAssertion":
      return !0;
    default:
      return !1;
  }
}
function tsIsInvalidArrowParamsError(error, returnTypeStart) {
  if (error.pos >= returnTypeStart) return !1;
  switch (error.reasonCode) {
    case "AwaitBindingIdentifier":
    case "AwaitExpressionFormalParameter":
    case "IllegalLanguageModeDirective":
    case "ParamDupe":
    case "StrictEvalArgumentsBinding":
    case "VarRedeclaration":
    case "YieldInParameter":
      return !1;
    default:
      return !0;
  }
}
function tsHasUnambiguousArrowParams(params) {
  if (!params?.length) return !0;
  let first = params[0];
  switch ((first?.type === "AssignmentPattern" || first?.type === "AssignmentExpression") && (first = first.left), first?.type) {
    case "RestElement":
    case "SpreadElement":
      return !0;
    case "TSTypeCastExpression":
      return first.expression.type === "Identifier" || first.expression.type === "ThisExpression";
    case "Identifier":
      return !!first.typeAnnotation || !!first.optional;
    default:
      return !1;
  }
}
var ClassMemberModifiers = buildModifiersMap(["declare", "private", "public", "protected", "override", "abstract", "readonly", "static"], ["in", "out"]), IndexSignatureModifiers = buildModifiersMap(["readonly"], ["declare", "abstract", "private", "protected", "public", "static", "override"]), BindingElementModifiers = buildModifiersMap(["public", "private", "protected", "override", "readonly"]), AccessModifiers = buildModifiersMap(["private", "public", "protected"]);
function createTypeParameterParser(allowed, disallowed, errorTemplate = TSErrors.InvalidModifierOnTypeParameter) {
  let modifiers = buildModifiersMap(allowed, disallowed);
  return function() {
    let node = this.startNode();
    return this.tsParseModifiers(modifiers, errorTemplate, node), node.name = this.tsParseTypeParameterName(), node.constraint = this.tsEatThenParseType(77), node.default = this.tsEatThenParseType(25), this.finishNode(node, "TSTypeParameter");
  };
}
var disallowedTypeParameterModifiers = ["public", "private", "protected", "readonly", "declare", "abstract", "override"], parseInOutTypeParameter = createTypeParameterParser(["in", "out"], ["const", ...disallowedTypeParameterModifiers]), parseConstTypeParameter = createTypeParameterParser(["const"], ["in", "out"], TSErrors.InvalidModifierOnTypeParameterPositions), parseInOutConstTypeParameter = createTypeParameterParser(["in", "out", "const"], disallowedTypeParameterModifiers);
function typescript(superClass) {
  return class extends superClass {
    getScopeHandler() {
      return TypeScriptScopeHandler;
    }
    tsIsIdentifier() {
      return tokenIsIdentifier(this.state.type);
    }
    tsParseModifier(modifiers, stopOnStartOfClassStaticBlock, hasSeenStaticModifier) {
      if (!tokenIsIdentifier(this.state.type) && this.state.type !== 54 && this.state.type !== 71)
        return;
      let modifier = this.state.value;
      if (modifiers.has(modifier)) {
        if (hasSeenStaticModifier && this.match(103) || stopOnStartOfClassStaticBlock && this.tsIsStartOfStaticBlocks())
          return;
        let next = this.lookahead();
        if (!tsTokenCanFollowModifier(next.type) || !this.match(103) && hasNewLine(this.input, this.state.end, next.start))
          return;
        let escapedKeywordLoc = this.state.containsEsc && !tokenIsIdentifier(this.state.type) ? this.state.startLoc : null;
        return escapedKeywordLoc && (this.state.containsEsc = !1), this.next(), escapedKeywordLoc && this.raise(Errors.InvalidEscapedReservedWord, escapedKeywordLoc, {
          reservedWord: modifier
        }), modifier;
      }
    }
    tsParseModifiers(modifiers, errorTemplate = TSErrors.InvalidModifierOnTypeMember, modified, stopOnStartOfClassStaticBlock = !1) {
      let enforceOrder = (loc, modifier, before, after) => {
        modifier === before && modified[after] && this.raise(TSErrors.InvalidModifiersOrder, loc, {
          orderedModifiers: [before, after]
        });
      }, incompatible = (loc, modifier, mod1, mod2) => {
        (modified[mod1] && modifier === mod2 || modified[mod2] && modifier === mod1) && this.raise(TSErrors.IncompatibleModifiers, loc, {
          modifiers: [mod1, mod2]
        });
      };
      for (; ; ) {
        let {
          startLoc
        } = this.state, modifier = this.tsParseModifier(modifiers, stopOnStartOfClassStaticBlock, modified.static);
        if (!modifier) break;
        tsIsAccessModifier(modifier) ? modified.accessibility ? this.raise(TSErrors.DuplicateAccessibilityModifier, startLoc, {
          modifier
        }) : (enforceOrder(startLoc, modifier, modifier, "override"), enforceOrder(startLoc, modifier, modifier, "static"), enforceOrder(startLoc, modifier, modifier, "readonly"), modified.accessibility = modifier) : tsIsVarianceAnnotations(modifier) ? (modified[modifier] && this.raise(TSErrors.DuplicateModifier, startLoc, {
          modifier
        }), modified[modifier] = !0, enforceOrder(startLoc, modifier, "in", "out")) : (Object.hasOwn(modified, modifier) ? this.raise(TSErrors.DuplicateModifier, startLoc, {
          modifier
        }) : (enforceOrder(startLoc, modifier, "static", "readonly"), enforceOrder(startLoc, modifier, "static", "override"), enforceOrder(startLoc, modifier, "override", "readonly"), enforceOrder(startLoc, modifier, "abstract", "override"), incompatible(startLoc, modifier, "declare", "override"), incompatible(startLoc, modifier, "static", "abstract")), modified[modifier] = !0), modifiers.get(modifier) || this.raise(errorTemplate, startLoc, {
          modifier
        });
      }
    }
    tsIsListTerminator(kind) {
      switch (kind) {
        case "EnumMembers":
        case "TypeMembers":
          return this.match(4);
        case "HeritageClauseElement":
          return this.match(2);
        case "TupleElementTypes":
          return this.match(1);
        case "TypeParametersOrArguments":
          return this.match(44);
      }
    }
    tsParseList(kind, parseElement) {
      let result = [];
      for (; !this.tsIsListTerminator(kind); )
        result.push(parseElement.call(this));
      return result;
    }
    tsParseDelimitedList(kind, parseElement, refTrailingCommaPos) {
      return nonNull(this.tsParseDelimitedListWorker(kind, parseElement, !0, refTrailingCommaPos));
    }
    tsParseDelimitedListWorker(kind, parseElement, expectSuccess, refTrailingCommaPos) {
      let result = [], trailingCommaPos = -1;
      for (; !this.tsIsListTerminator(kind); ) {
        trailingCommaPos = -1;
        let element = parseElement.call(this);
        if (element == null)
          return;
        if (result.push(element), this.eat(8)) {
          trailingCommaPos = this.state.lastTokStartLoc.index;
          continue;
        }
        if (this.tsIsListTerminator(kind))
          break;
        expectSuccess && this.expect(8);
        return;
      }
      return refTrailingCommaPos && (refTrailingCommaPos.value = trailingCommaPos), result;
    }
    tsParseBracketedList(kind, parseElement, bracket, skipFirstToken, refTrailingCommaPos) {
      skipFirstToken || (bracket ? this.expect(0) : this.expect(43));
      let result = this.tsParseDelimitedList(kind, parseElement, refTrailingCommaPos);
      return bracket ? this.expect(1) : this.expect(44), result;
    }
    tsParseImportType() {
      let node = this.startNode();
      return this.expect(79), this.expect(6), this.match(133) ? node.source = this.parseStringLiteral(this.state.value) : (this.raise(TSErrors.UnsupportedImportTypeArgument, this.state.startLoc), node.source = this.tsParseNonConditionalType()), this.eat(8) ? node.options = this.tsParseImportTypeOptions() : node.options = null, this.expect(7), this.eat(12) && (node.qualifier = this.tsParseEntityName(3)), this.match(43) && (node.typeArguments = this.tsParseTypeArguments()), this.finishNode(node, "TSImportType");
    }
    tsParseImportTypeOptions() {
      let node = this.startNode();
      this.expect(2);
      let withProperty = this.startNode();
      return this.isContextual(72) ? (withProperty.method = !1, withProperty.key = this.parseIdentifier(!0), withProperty.computed = !1, withProperty.shorthand = !1) : this.unexpected(null, 72), this.expect(10), withProperty.value = this.tsParseImportTypeWithPropertyValue(), node.properties = [this.finishObjectProperty(withProperty)], this.eat(8), this.expect(4), this.finishNode(node, "ObjectExpression");
    }
    tsParseImportTypeWithPropertyValue() {
      let node = this.startNode(), properties = [];
      for (this.expect(2); !this.match(4); ) {
        let type = this.state.type;
        tokenIsIdentifier(type) || type === 133 ? properties.push(super.parsePropertyDefinition(null)) : this.unexpected(), this.eat(8);
      }
      return node.properties = properties, this.next(), this.finishNode(node, "ObjectExpression");
    }
    tsParseEntityName(flags) {
      let entity;
      if (flags & 1 && this.match(74))
        if (flags & 2)
          entity = this.parseIdentifier(!0);
        else {
          let node = this.startNode();
          this.next(), entity = this.finishNode(node, "ThisExpression");
        }
      else
        entity = this.parseIdentifier(!!(flags & 1));
      for (; this.eat(12); ) {
        let node = this.startNodeAtNode(entity);
        node.left = entity, node.right = this.parseIdentifier(!!(flags & 1)), entity = this.finishNode(node, "TSQualifiedName");
      }
      return entity;
    }
    tsParseTypeReference() {
      let node = this.startNode();
      return node.typeName = this.tsParseEntityName(1), !this.hasPrecedingLineBreak() && this.match(43) && (node.typeArguments = this.tsParseTypeArguments()), this.finishNode(node, "TSTypeReference");
    }
    tsParseThisTypePredicate(lhs) {
      this.next();
      let node = this.startNodeAtNode(lhs);
      return node.parameterName = lhs, node.typeAnnotation = this.tsParseTypeAnnotation(!1), node.asserts = !1, this.finishNode(node, "TSTypePredicate");
    }
    tsParseThisTypeNode() {
      let node = this.startNode();
      return this.next(), this.finishNode(node, "TSThisType");
    }
    tsParseTypeQuery() {
      let node = this.startNode();
      return this.expect(83), this.match(79) ? node.exprName = this.tsParseImportType() : node.exprName = this.tsParseEntityName(1), !this.hasPrecedingLineBreak() && this.match(43) && (node.typeArguments = this.tsParseTypeArguments()), this.finishNode(node, "TSTypeQuery");
    }
    tsTryParseTypeParameters(parseTypeParameter) {
      if (this.match(43))
        return this.tsParseTypeParameters(parseTypeParameter);
    }
    tsParseTypeParameters(parseTypeParameter) {
      let node = this.startNode();
      this.match(43) || this.match(141) ? this.next() : this.unexpected();
      let refTrailingCommaPos = {
        value: -1
      };
      return node.params = this.tsParseBracketedList("TypeParametersOrArguments", parseTypeParameter, !1, !0, refTrailingCommaPos), node.params.length === 0 && this.raise(TSErrors.EmptyTypeParameters, node), refTrailingCommaPos.value !== -1 && this.addExtra(node, "trailingComma", refTrailingCommaPos.value), this.finishNode(node, "TSTypeParameterDeclaration");
    }
    tsFillSignature(returnToken, signature) {
      let returnTokenRequired = returnToken === 15, paramsKey = "params", returnTypeKey = "returnType";
      signature.typeParameters = this.tsTryParseTypeParameters(parseConstTypeParameter), this.expect(6), signature[paramsKey] = this.tsParseBindingListForSignature(), returnTokenRequired ? signature[returnTypeKey] = this.tsParseTypeOrTypePredicateAnnotation(returnToken) : this.match(returnToken) && (signature[returnTypeKey] = this.tsParseTypeOrTypePredicateAnnotation(returnToken));
    }
    tsParseBindingListForSignature() {
      let list = super.parseBindingList(7, 41, 2);
      for (let pattern of list) {
        let {
          type
        } = pattern;
        (type === "AssignmentPattern" || type === "TSParameterProperty") && this.raise(TSErrors.UnsupportedSignatureParameterKind, pattern, {
          type
        });
      }
      return list;
    }
    tsParseTypeMemberSemicolon() {
      !this.eat(8) && !this.isLineTerminator() && this.expect(9);
    }
    tsParseSignatureMember(kind, node) {
      return this.tsFillSignature(10, node), this.tsParseTypeMemberSemicolon(), this.finishNode(node, kind);
    }
    tsIsUnambiguouslyIndexSignature() {
      return this.nextToken(), tokenIsIdentifier(this.state.type) ? (this.nextToken(), this.match(10)) : !1;
    }
    tsTryParseIndexSignature(node) {
      if (!(this.match(0) && this.tsTokenLookAhead(this.tsIsUnambiguouslyIndexSignature)))
        return;
      this.expect(0);
      let id = this.parseIdentifier();
      id.typeAnnotation = this.tsParseTypeAnnotation(), this.resetEndLocation(id), this.expect(1), node.parameters = [id];
      let type = this.tsTryParseTypeAnnotation();
      return type && (node.typeAnnotation = type), this.tsParseTypeMemberSemicolon(), this.finishNode(node, "TSIndexSignature");
    }
    tsParsePropertyOrMethodSignature(node, readonly) {
      if (this.eat(13) && (node.optional = !0), this.match(6) || this.match(43)) {
        readonly && this.raise(TSErrors.ReadonlyForMethodSignature, node);
        let method = node;
        if (method.kind && this.match(43) && this.raise(TSErrors.AccessorCannotHaveTypeParameters, this.state.curPosition()), this.tsFillSignature(10, method), this.tsParseTypeMemberSemicolon(), method.kind === "get")
          method.params.length > 0 && (this.raise(Errors.BadGetterArity, this.state.curPosition()), this.isThisParam(method.params[0]) && this.raise(TSErrors.AccessorCannotDeclareThisParameter, this.state.curPosition()));
        else if (method.kind === "set") {
          if (method.params.length !== 1)
            this.raise(Errors.BadSetterArity, this.state.curPosition());
          else {
            let firstParameter = method.params[0];
            this.isThisParam(firstParameter) && this.raise(TSErrors.AccessorCannotDeclareThisParameter, this.state.curPosition()), firstParameter.type === "Identifier" && firstParameter.optional && this.raise(TSErrors.SetAccessorCannotHaveOptionalParameter, this.state.curPosition()), firstParameter.type === "RestElement" && this.raise(TSErrors.SetAccessorCannotHaveRestParameter, this.state.curPosition());
          }
          method.returnType && this.raise(TSErrors.SetAccessorCannotHaveReturnType, method.returnType);
        } else
          method.kind = "method";
        return this.finishNode(method, "TSMethodSignature");
      } else {
        let property = node;
        readonly && (property.readonly = !0);
        let type = this.tsTryParseTypeAnnotation();
        return type && (property.typeAnnotation = type), this.tsParseTypeMemberSemicolon(), this.finishNode(property, "TSPropertySignature");
      }
    }
    tsParseTypeMember() {
      let node = this.startNode();
      if (this.match(6) || this.match(43))
        return this.tsParseSignatureMember("TSCallSignatureDeclaration", node);
      if (this.match(73)) {
        let id = this.startNode();
        return this.next(), this.match(6) || this.match(43) ? this.tsParseSignatureMember("TSConstructSignatureDeclaration", node) : (node.key = this.createIdentifier(id, "new"), this.tsParsePropertyOrMethodSignature(node, !1));
      }
      this.tsParseModifiers(IndexSignatureModifiers, void 0, node);
      let idx = this.tsTryParseIndexSignature(node);
      return idx || (super.parsePropertyName(node), !node.computed && node.key.type === "Identifier" && (node.key.name === "get" || node.key.name === "set") && tsTokenCanFollowModifier(this.state.type) && (node.kind = node.key.name, super.parsePropertyName(node), !this.match(6) && !this.match(43) && this.unexpected(null, 6)), this.tsParsePropertyOrMethodSignature(node, !!node.readonly));
    }
    tsParseTypeLiteral() {
      let node = this.startNode();
      return node.members = this.tsParseObjectTypeMembers(), this.finishNode(node, "TSTypeLiteral");
    }
    tsParseObjectTypeMembers() {
      this.expect(2);
      let members = this.tsParseList("TypeMembers", this.tsParseTypeMember);
      return this.expect(4), members;
    }
    tsIsStartOfMappedType() {
      return this.nextToken(), this.match(49) ? (this.nextToken(), this.isContextual(121)) : (this.isContextual(121) && this.nextToken(), !this.match(0) || (this.nextToken(), !this.tsIsIdentifier()) ? !1 : (this.nextToken(), this.match(54)));
    }
    tsParseMappedType() {
      let node = this.startNode();
      return this.expect(2), this.match(49) ? (node.readonly = this.state.value, this.next(), this.expectContextual(121)) : this.eatContextual(121) && (node.readonly = !0), this.expect(0), node.key = this.tsParseTypeParameterName(), node.constraint = this.tsExpectThenParseType(54), node.nameType = this.eatContextual(90) ? this.tsParseType() : null, this.expect(1), this.match(49) ? (node.optional = this.state.value, this.next(), this.expect(13)) : this.eat(13) && (node.optional = !0), node.typeAnnotation = this.tsTryParseType(), this.semicolon(), this.expect(4), this.finishNode(node, "TSMappedType");
    }
    tsParseTupleType() {
      let node = this.startNode();
      node.elementTypes = this.tsParseBracketedList("TupleElementTypes", this.tsParseTupleElementType, !0, !1);
      let seenOptionalElement = !1;
      return node.elementTypes.forEach((elementNode) => {
        let {
          type
        } = elementNode;
        seenOptionalElement && type !== "TSRestType" && type !== "TSOptionalType" && !(type === "TSNamedTupleMember" && elementNode.optional) && this.raise(TSErrors.OptionalTypeBeforeRequired, elementNode), seenOptionalElement ||= type === "TSNamedTupleMember" && elementNode.optional || type === "TSOptionalType";
      }), this.finishNode(node, "TSTupleType");
    }
    tsParseTupleElementType() {
      let restStartLoc = this.state.startLoc, rest = this.eat(17), {
        startLoc
      } = this.state, labeled, label, optional, type, chAfterWord = tokenIsKeywordOrIdentifier(this.state.type) ? this.lookaheadCharCode() : null;
      if (chAfterWord === 58)
        labeled = !0, optional = !1, label = this.parseIdentifier(!0), this.expect(10), type = this.tsParseType();
      else if (chAfterWord === 63) {
        optional = !0;
        let wordName = this.state.value, typeOrLabel = this.tsParseNonArrayType();
        this.lookaheadCharCode() === 58 ? (labeled = !0, label = this.createIdentifier(this.startNodeAt(startLoc), wordName), this.expect(13), this.expect(10), type = this.tsParseType()) : (labeled = !1, type = typeOrLabel, this.expect(13));
      } else
        type = this.tsParseType(), optional = this.eat(13), labeled = this.eat(10);
      if (labeled) {
        let labeledNode;
        label ? (labeledNode = this.startNodeAt(startLoc), labeledNode.optional = optional, labeledNode.label = label, labeledNode.elementType = type, this.eat(13) && (labeledNode.optional = !0, this.raise(TSErrors.TupleOptionalAfterType, this.state.lastTokStartLoc))) : (labeledNode = this.startNodeAt(startLoc), labeledNode.optional = optional, this.raise(TSErrors.InvalidTupleMemberLabel, type), labeledNode.label = type, labeledNode.elementType = this.tsParseType()), type = this.finishNode(labeledNode, "TSNamedTupleMember");
      } else if (optional) {
        let optionalTypeNode = this.startNodeAt(startLoc);
        optionalTypeNode.typeAnnotation = type, type = this.finishNode(optionalTypeNode, "TSOptionalType");
      }
      if (rest) {
        let restNode = this.startNodeAt(restStartLoc);
        restNode.typeAnnotation = type, type = this.finishNode(restNode, "TSRestType");
      }
      return type;
    }
    tsParseParenthesizedType() {
      let node = this.startNode();
      return this.expect(6), node.typeAnnotation = this.tsParseType(), this.expect(7), this.finishNode(node, "TSParenthesizedType");
    }
    tsParseFunctionOrConstructorType(type, abstract) {
      let node = this.startNode();
      return type === "TSConstructorType" && (node.abstract = !!abstract, abstract && this.next(), this.next()), this.tsInConditionalTypesContext(() => this.tsFillSignature(15, node)), this.finishNode(node, type);
    }
    tsParseLiteralTypeNode() {
      let node = this.startNode();
      switch (this.state.type) {
        case 134:
        case 135:
        case 133:
        case 81:
        case 82:
          node.literal = super.parseExprAtom();
          break;
        default:
          this.unexpected();
      }
      return this.finishNode(node, "TSLiteralType");
    }
    tsParseTemplateLiteralType() {
      let startLoc = this.state.startLoc, curElt = this.parseTemplateElement(!1), quasis = [curElt];
      if (curElt.tail) {
        let node = this.startNodeAt(startLoc), literal = this.startNodeAt(startLoc);
        return literal.expressions = [], literal.quasis = quasis, node.literal = this.finishNode(literal, "TemplateLiteral"), this.finishNode(node, "TSLiteralType");
      } else {
        let substitutions = [];
        for (; !curElt.tail; )
          substitutions.push(this.tsParseType()), this.readTemplateContinuation(), quasis.push(curElt = this.parseTemplateElement(!1));
        let node = this.startNodeAt(startLoc);
        return node.types = substitutions, node.quasis = quasis, this.finishNode(node, "TSTemplateLiteralType");
      }
    }
    parseTemplateSubstitution() {
      return this.state.inType ? this.tsParseType() : super.parseTemplateSubstitution();
    }
    tsParseThisTypeOrThisTypePredicate() {
      let thisKeyword = this.tsParseThisTypeNode();
      return this.isContextual(115) && !this.hasPrecedingLineBreak() ? this.tsParseThisTypePredicate(thisKeyword) : thisKeyword;
    }
    tsParseNonArrayType() {
      switch (this.state.type) {
        case 133:
        case 134:
        case 135:
        case 81:
        case 82:
          return this.tsParseLiteralTypeNode();
        case 49:
          if (this.state.value === "-") {
            let node = this.startNode(), nextToken = this.lookahead();
            nextToken.type !== 134 && nextToken.type !== 135 && this.unexpected();
            let unary = this.startNode();
            return this.next(), unary.operator = "-", unary.prefix = !0, unary.argument = nextToken.type === 134 ? this.parseNumericLiteral(this.state.value) : this.parseBigIntLiteral(this.state.value), node.literal = this.finishNode(unary, "UnaryExpression"), this.finishNode(node, "TSLiteralType");
          }
          break;
        case 74:
          return this.tsParseThisTypeOrThisTypePredicate();
        case 83:
          return this.tsParseTypeQuery();
        case 79:
          return this.tsParseImportType();
        case 2: {
          let next = this.nextTokenStart(), ch = this.input.charCodeAt(next);
          return (ch === 91 || ch === 43 || ch === 45 || ch === 114 && this.isUnparsedContextual(next, "readonly")) && this.tsTokenLookAhead(this.tsIsStartOfMappedType) ? this.tsParseMappedType() : this.tsParseTypeLiteral();
        }
        case 0:
          return this.tsParseTupleType();
        case 6:
          if (!(this.optionFlags & 2048)) {
            let startLoc = this.state.startLoc;
            this.next();
            let type = this.tsParseType();
            return this.expect(7), this.addExtra(type, "parenthesized", !0), this.addExtra(type, "parenStart", startLoc.index), type;
          }
          return this.tsParseParenthesizedType();
        case 21:
        case 20:
          return this.tsParseTemplateLiteralType();
        default: {
          let {
            type
          } = this.state;
          if (tokenIsIdentifier(type) || type === 84 || type === 80) {
            let nodeType = type === 84 ? "TSVoidKeyword" : type === 80 ? "TSNullKeyword" : keywordTypeFromName(this.state.value);
            if (nodeType !== void 0 && this.lookaheadCharCode() !== 46) {
              let node = this.startNode();
              return this.next(), this.finishNode(node, nodeType);
            }
            return this.tsParseTypeReference();
          }
        }
      }
      throw this.unexpected();
    }
    tsParseArrayTypeOrHigher() {
      let {
        startLoc
      } = this.state, type = this.tsParseNonArrayType();
      for (; !this.hasPrecedingLineBreak() && this.eat(0); )
        if (this.match(1)) {
          let node = this.startNodeAt(startLoc);
          node.elementType = type, this.expect(1), type = this.finishNode(node, "TSArrayType");
        } else {
          let node = this.startNodeAt(startLoc);
          node.objectType = type, node.indexType = this.tsParseType(), this.expect(1), type = this.finishNode(node, "TSIndexedAccessType");
        }
      return type;
    }
    tsParseTypeOperator() {
      let node = this.startNode(), operator = this.state.value;
      return this.next(), node.operator = operator, node.typeAnnotation = this.tsParseTypeOperatorOrHigher(), operator === "readonly" && this.tsCheckTypeAnnotationForReadOnly(node), this.finishNode(node, "TSTypeOperator");
    }
    tsCheckTypeAnnotationForReadOnly(node) {
      switch (node.typeAnnotation.type) {
        case "TSTupleType":
        case "TSArrayType":
          return;
        default:
          this.raise(TSErrors.UnexpectedReadonly, node);
      }
    }
    tsParseInferType() {
      let node = this.startNode();
      this.expectContextual(114);
      let typeParameter = this.startNode();
      return typeParameter.name = this.tsParseTypeParameterName(), typeParameter.constraint = this.match(77) ? this.tsTryParse(this.tsParseConstraintForInferType) : void 0, node.typeParameter = this.finishNode(typeParameter, "TSTypeParameter"), this.finishNode(node, "TSInferType");
    }
    tsParseConstraintForInferType() {
      this.next();
      let constraint = this.tsInConditionalTypesContext(this.tsParseType, !0);
      if (this.state.inDisallowConditionalTypesContext || !this.match(13))
        return constraint;
    }
    tsParseTypeOperatorOrHigher() {
      return tokenIsTSTypeOperator(this.state.type) && !this.state.containsEsc ? this.tsParseTypeOperator() : this.isContextual(114) ? this.tsParseInferType() : this.tsInConditionalTypesContext(this.tsParseArrayTypeOrHigher);
    }
    tsParseUnionOrIntersectionType(kind, parseConstituentType, operator) {
      let startLoc = this.state.startLoc, hasLeadingOperator = this.eat(operator), first = parseConstituentType.call(this);
      if (!hasLeadingOperator && !this.match(operator))
        return first;
      let node = this.startNodeAt(startLoc), types2 = [first];
      for (; this.eat(operator); ) types2.push(parseConstituentType.call(this));
      return node.types = types2, this.finishNode(node, kind);
    }
    tsParseIntersectionTypeOrHigher() {
      return this.tsParseUnionOrIntersectionType("TSIntersectionType", this.tsParseTypeOperatorOrHigher, 41);
    }
    tsParseUnionTypeOrHigher() {
      return this.tsParseUnionOrIntersectionType("TSUnionType", this.tsParseIntersectionTypeOrHigher, 39);
    }
    tsIsStartOfFunctionType() {
      if (this.match(43))
        return !0;
      if (!this.match(6)) return !1;
      let ch = this.lookaheadCharCode();
      return ch === 41 ? !0 : ch < 128 && !isIdentifierStart(ch) && ch !== 92 && ch !== 46 && ch !== 123 && ch !== 91 && ch !== 37 ? !1 : this.tsLookAhead(this.tsIsUnambiguouslyStartOfFunctionType);
    }
    tsSkipParameterStart() {
      if (tokenIsIdentifier(this.state.type) || this.match(74))
        return this.next(), !0;
      let isObjectPattern = this.match(2);
      if (isObjectPattern || this.match(0)) {
        isObjectPattern || this.next();
        let {
          errors
        } = this.state, previousErrorCount = errors.length, scopeStacksSnapshot = this.snapshotScopeStacks();
        try {
          return isObjectPattern ? this.parseObjectLike(4, !0) : super.parseBindingList(1, 93, 1), errors.length === previousErrorCount;
        } catch {
          return this.restoreScopeStacks(scopeStacksSnapshot), !1;
        }
      }
      return !1;
    }
    tsIsUnambiguouslyStartOfFunctionType() {
      return this.next(), !!(this.match(7) || this.match(17) || this.tsSkipParameterStart() && (this.match(10) || this.match(8) || this.match(13) || this.match(25) || this.match(7) && (this.next(), this.match(15))));
    }
    tsParseTypeOrTypePredicateAnnotation(returnToken) {
      return this.tsInType(() => {
        let t = this.startNode();
        this.expect(returnToken);
        let startLoc = this.state.startLoc, asserts = this.match(108) && !!this.tsTryParse(this.tsParseTypePredicateAsserts);
        if (asserts && this.match(74)) {
          let node2 = this.startNodeAt(startLoc), thisTypePredicate = this.tsParseThisTypeOrThisTypePredicate();
          return thisTypePredicate.type === "TSThisType" ? (node2.parameterName = thisTypePredicate, node2.asserts = !0, node2.typeAnnotation = null, thisTypePredicate = this.finishNode(node2, "TSTypePredicate")) : (this.resetStartLocationFromNode(thisTypePredicate, node2), thisTypePredicate.asserts = !0), t.typeAnnotation = thisTypePredicate, this.finishNode(t, "TSTypeAnnotation");
        }
        let typePredicateVariable;
        if (this.match(132) ? typePredicateVariable = this.tsTryParse(this.tsParseTypePredicatePrefix) : this.tsIsIdentifier() && this.isUnparsedContextual(this.nextTokenInLineStart(), "is") && (typePredicateVariable = this.tsParseTypePredicatePrefix()), !typePredicateVariable) {
          if (!asserts)
            return this.tsParseTypeAnnotation(!1, t);
          let node2 = this.startNodeAt(startLoc);
          return node2.parameterName = this.parseIdentifier(), node2.asserts = asserts, node2.typeAnnotation = null, t.typeAnnotation = this.finishNode(node2, "TSTypePredicate"), this.finishNode(t, "TSTypeAnnotation");
        }
        let node = this.startNodeAt(startLoc), type = this.tsParseTypeAnnotation(!1);
        return node.parameterName = typePredicateVariable, node.typeAnnotation = type, node.asserts = asserts, t.typeAnnotation = this.finishNode(node, "TSTypePredicate"), this.finishNode(t, "TSTypeAnnotation");
      });
    }
    tsTryParseTypeOrTypePredicateAnnotation() {
      if (this.match(10))
        return this.tsParseTypeOrTypePredicateAnnotation(10);
    }
    tsTryParseTypeAnnotation() {
      if (this.match(10))
        return this.tsParseTypeAnnotation();
    }
    tsTryParseType() {
      return this.tsEatThenParseType(10);
    }
    tsParseTypePredicatePrefix() {
      let id = this.parseIdentifier();
      if (this.isContextual(115) && !this.hasPrecedingLineBreak())
        return this.next(), id;
    }
    tsParseTypePredicateAsserts() {
      if (this.state.type !== 108)
        return !1;
      let containsEsc = this.state.containsEsc;
      return this.next(), !tokenIsIdentifier(this.state.type) && !this.match(74) ? !1 : (containsEsc && this.raise(Errors.InvalidEscapedReservedWord, this.state.lastTokStartLoc, {
        reservedWord: "asserts"
      }), !0);
    }
    tsParseTypeAnnotation(eatColon = !0, t = this.startNode()) {
      return this.tsInType(() => {
        eatColon && this.expect(10), t.typeAnnotation = this.tsParseType();
      }), this.finishNode(t, "TSTypeAnnotation");
    }
    tsParseType() {
      assert(this.state.inType);
      let type = this.tsParseNonConditionalType();
      if (this.state.inDisallowConditionalTypesContext || this.hasPrecedingLineBreak() || !this.eat(77))
        return type;
      let node = this.startNodeAtNode(type);
      return node.checkType = type, node.extendsType = this.tsInConditionalTypesContext(this.tsParseNonConditionalType, !0), this.expect(13), node.trueType = this.tsParseType(), this.expect(10), node.falseType = this.tsParseType(), this.finishNode(node, "TSConditionalType");
    }
    isAbstractConstructorSignature() {
      return this.isContextual(123) && this.isLookaheadContextual("new");
    }
    tsParseNonConditionalType() {
      return this.tsIsStartOfFunctionType() ? this.tsParseFunctionOrConstructorType("TSFunctionType") : this.match(73) ? this.tsParseFunctionOrConstructorType("TSConstructorType") : this.isAbstractConstructorSignature() ? this.tsParseFunctionOrConstructorType("TSConstructorType", !0) : this.tsParseUnionTypeOrHigher();
    }
    tsParseTypeAssertion() {
      this.getPluginOption("typescript", "disallowAmbiguousJSXLike") && this.raise(TSErrors.ReservedTypeAssertion, this.state.startLoc);
      let node = this.startNode();
      return node.typeAnnotation = this.tsInType(() => (this.next(), this.match(71) ? this.tsParseTypeReference() : this.tsParseType())), this.expect(44), this.state.canStartArrow = !1, node.expression = this.parseMaybeUnary(), this.finishNode(node, "TSTypeAssertion");
    }
    tsParseHeritageClause(token) {
      let originalStartLoc = this.state.startLoc, delimitedList = this.tsParseDelimitedList("HeritageClauseElement", () => {
        let expression = (this.state.canStartArrow = !1, super.parseExprSubscripts());
        tsIsEntityName(expression) || this.raise(TSErrors.InvalidHeritageClauseType, expression.start, {
          token
        });
        let nodeType = token === "extends" ? "TSInterfaceHeritage" : "TSClassImplements";
        if (expression.type === "TSInstantiationExpression")
          return expression.type = nodeType, expression;
        let node = this.startNodeAtNode(expression);
        return node.expression = expression, (this.match(43) || this.match(47)) && (node.typeArguments = this.tsParseTypeArgumentsInExpression()), this.finishNode(node, nodeType);
      });
      return delimitedList.length || this.raise(TSErrors.EmptyHeritageClauseType, originalStartLoc, {
        token
      }), delimitedList;
    }
    tsParseInterfaceDeclaration(node, properties = {}) {
      if (this.hasFollowingLineBreak()) return null;
      this.expectContextual(128), properties.declare && (node.declare = !0), tokenIsIdentifier(this.state.type) ? (node.id = this.parseIdentifier(), this.declareNameFromIdentifier(node.id, 130)) : (node.id = null, this.raise(TSErrors.MissingInterfaceName, this.state.startLoc)), node.typeParameters = this.tsTryParseTypeParameters(parseInOutConstTypeParameter), this.eat(77) && (node.extends = this.tsParseHeritageClause("extends"));
      let body = this.startNode();
      return body.body = this.tsInType(this.tsParseObjectTypeMembers), node.body = this.finishNode(body, "TSInterfaceBody"), this.finishNode(node, "TSInterfaceDeclaration");
    }
    tsParseTypeAliasDeclaration(node) {
      return node.id = this.parseIdentifier(), this.declareNameFromIdentifier(node.id, 2), node.typeAnnotation = this.tsInType(() => {
        if (node.typeParameters = this.tsTryParseTypeParameters(parseInOutTypeParameter), this.expect(25), this.isContextual(113) && this.lookaheadCharCode() !== 46) {
          let node2 = this.startNode();
          return this.next(), this.finishNode(node2, "TSIntrinsicKeyword");
        }
        return this.tsParseType();
      }), this.semicolon(), this.finishNode(node, "TSTypeAliasDeclaration");
    }
    tsInTopLevelContext(cb) {
      if (this.curContext() !== types.brace) {
        let oldContext = this.state.context;
        this.state.context = [oldContext[0]];
        try {
          return cb();
        } finally {
          this.state.context = oldContext;
        }
      } else
        return cb();
    }
    tsInType(cb) {
      let oldInType = this.state.inType;
      this.state.inType = !0;
      try {
        return cb.call(this);
      } finally {
        this.state.inType = oldInType;
      }
    }
    tsInConditionalTypesContext(cb, disallow = !1) {
      let wasDisallowed = this.state.inDisallowConditionalTypesContext;
      this.state.inDisallowConditionalTypesContext = disallow;
      try {
        return cb.call(this);
      } finally {
        this.state.inDisallowConditionalTypesContext = wasDisallowed;
      }
    }
    tsEatThenParseType(token) {
      if (this.match(token))
        return this.tsNextThenParseType();
    }
    tsExpectThenParseType(token) {
      return this.tsInType(() => (this.expect(token), this.tsParseType()));
    }
    tsNextThenParseType() {
      return this.tsInType(() => (this.next(), this.tsParseType()));
    }
    tsParseEnumMember() {
      let node = this.startNode();
      return node.id = this.match(133) ? super.parseStringLiteral(this.state.value) : this.parseIdentifier(!0), this.eat(25) && (node.initializer = super.parseMaybeAssignAllowIn()), this.finishNode(node, "TSEnumMember");
    }
    tsParseEnumDeclaration(node, properties = {}) {
      return properties.const && (node.const = !0), properties.declare && (node.declare = !0), this.expectContextual(125), node.id = this.parseIdentifier(), this.checkIdentifier(node.id, node.const ? 8971 : 8459), node.body = this.tsParseEnumBody(), this.finishNode(node, "TSEnumDeclaration");
    }
    tsParseEnumBody() {
      let node = this.startNode();
      return this.expect(2), node.members = this.tsParseDelimitedList("EnumMembers", this.tsParseEnumMember), this.expect(4), this.finishNode(node, "TSEnumBody");
    }
    tsParseModuleBlock(flags) {
      let node = this.startNode();
      this.scope.enter(flags), this.expect(2), super.parseBlockOrModuleBlockBody(node.body = [], void 0, !0, 4), this.next();
      let {
        scopeStack
      } = this.scope, blockScope = scopeStack[scopeStack.length - 1];
      if (this.scope.exit(), blockScope.deferredExports)
        for (let id of blockScope.deferredExports)
          !blockScope.tsNames.has(id.name) && !blockScope.names.has(id.name) && this.scope.checkLocalExport(id);
      return this.finishNode(node, "TSModuleBlock");
    }
    tsParseNamespaceDeclaration(node) {
      return node.id = this.tsParseEntityName(0), node.id.type === "Identifier" && this.checkIdentifier(node.id, 1024), this.prodParam.enter(0), node.body = this.tsParseModuleBlock(2048), this.prodParam.exit(), this.finishNode(node, "TSModuleDeclaration");
    }
    tsParseAmbientExternalModuleDeclaration(node) {
      let isGlobal = this.isContextual(111);
      if (isGlobal)
        node.kind = "global", node.id = this.parseIdentifier();
      else {
        node.kind = "module";
        let {
          type,
          value
        } = this.state;
        type === 133 ? node.id = super.parseStringLiteral(value) : tokenIsIdentifier(type) ? (this.raise(TSErrors.InlineModuleDeclarationMustUseString, this.state.startLoc), node.id = this.tsParseEntityName(0)) : type === 2 ? this.raise(TSErrors.EmptyNamespaceName, this.state.startLoc) : (this.raise(TSErrors.InvalidNamespaceName, this.state.startLoc, value), node.id = super.parseExprAtom());
      }
      return this.match(2) ? (this.prodParam.enter(0), node.body = this.tsParseModuleBlock(isGlobal ? 4096 : 1024), this.prodParam.exit()) : this.semicolon(), this.finishNode(node, "TSModuleDeclaration");
    }
    tsParseImportEqualsDeclaration(node, maybeDefaultIdentifier, bindingType = 4096) {
      node.id = maybeDefaultIdentifier || this.parseIdentifier(), this.checkIdentifier(node.id, bindingType), this.expect(25);
      let moduleReference = this.tsParseModuleReference();
      return node.importKind === "type" && moduleReference.type !== "TSExternalModuleReference" && this.raise(TSErrors.ImportAliasHasImportType, moduleReference), node.moduleReference = moduleReference, this.semicolon(), this.finishNode(node, "TSImportEqualsDeclaration");
    }
    tsIsExternalModuleReference() {
      return this.isContextual(118) && this.lookaheadCharCode() === 40;
    }
    tsParseModuleReference() {
      return this.tsIsExternalModuleReference() ? this.tsParseExternalModuleReference() : this.tsParseEntityName(0);
    }
    tsParseExternalModuleReference() {
      let node = this.startNode();
      return this.expectContextual(118), this.expect(6), this.match(133) || this.unexpected(), node.expression = super.parseExprAtom(), this.expect(7), this.sawUnambiguousESM = !0, this.finishNode(node, "TSExternalModuleReference");
    }
    tsTokenLookAhead(f) {
      let state = this.state, wasLookahead = this.isLookahead;
      this.state = this.createLookaheadState(state), this.isLookahead = !0;
      try {
        return f.call(this);
      } finally {
        this.isLookahead = wasLookahead, this.state = state;
      }
    }
    tsLookAhead(f) {
      let state = this.state.clone(), res = f.call(this);
      return this.state = state, res;
    }
    tsTryParseAndCatch(f) {
      let result = this.tryParse((abort) => f() || abort());
      if (!(result.aborted || !result.node))
        return result.error && (this.state = result.failState), result.node;
    }
    tsTryParse(f) {
      let state = this.state.clone(), result = f.call(this);
      if (result !== void 0 && result !== !1)
        return result;
      this.state = state;
    }
    tsTryParseDeclare(node) {
      if (this.isLineTerminator())
        return;
      let startType = this.state.type;
      return this.tsInAmbientContext(() => {
        switch (startType) {
          case 64:
            return node.declare = !0, super.parseFunctionStatement(node, !1, 2);
          case 76:
            return node.declare = !0, this.parseClass(node, !0, !1);
          case 125:
            return this.tsParseEnumDeclaration(node, {
              declare: !0
            });
          case 111:
            return this.tsParseAmbientExternalModuleDeclaration(node);
          case 97:
            if (this.state.containsEsc)
              return;
          case 71:
          case 70:
            return !this.match(71) || !this.isLookaheadContextual("enum") ? (node.declare = !0, this.parseVarStatement(node, this.state.value, !0)) : (this.expect(71), this.tsParseEnumDeclaration(node, {
              const: !0,
              declare: !0
            }));
          case 106:
            if (this.isUsing())
              return this.raise(TSErrors.InvalidModifierOnUsingDeclaration, this.state.startLoc, "declare"), node.declare = !0, this.parseVarStatement(node, "using", !0);
            break;
          case 93:
            if (this.isAwaitUsing())
              return this.raise(TSErrors.InvalidModifierOnAwaitUsingDeclaration, this.state.startLoc, "declare"), node.declare = !0, this.next(), this.parseVarStatement(node, "await using", !0);
            break;
          case 128: {
            let result = this.tsParseInterfaceDeclaration(node, {
              declare: !0
            });
            if (result) return result;
          }
          default:
            if (tokenIsIdentifier(startType))
              return this.tsParseDeclaration(node, this.state.type, !0, null);
        }
      });
    }
    tsTryParseExportDeclaration() {
      return this.tsParseDeclaration(this.startNode(), this.state.type, !0, null);
    }
    tsParseDeclaration(node, type, next, decorators) {
      switch (type) {
        case 123:
          if (this.tsCheckLineTerminator(next) && (this.match(76) || tokenIsIdentifier(this.state.type)))
            return this.tsParseAbstractDeclaration(node, decorators);
          break;
        case 126:
          if (this.tsCheckLineTerminator(next))
            return this.tsParseAmbientExternalModuleDeclaration(node);
          break;
        case 127:
          if (this.tsCheckLineTerminator(next) && tokenIsIdentifier(this.state.type))
            return node.kind = "namespace", this.tsParseNamespaceDeclaration(node);
          break;
        case 129:
          if (this.tsCheckLineTerminator(next) && tokenIsIdentifier(this.state.type))
            return this.tsParseTypeAliasDeclaration(node);
          break;
      }
    }
    tsCheckLineTerminator(next) {
      return next ? this.hasFollowingLineBreak() ? !1 : (this.next(), !0) : !this.isLineTerminator();
    }
    tsTryParseGenericAsyncArrowFunction(startLoc) {
      if (!this.match(43)) return;
      let res = this.tsTryParseAndCatch(() => {
        let node = this.startNodeAt(startLoc);
        node.typeParameters = this.tsParseTypeParameters(parseConstTypeParameter), super.parseFunctionParams(node), node.returnType = this.tsTryParseTypeOrTypePredicateAnnotation();
        let arrowStartPos = this.offsetToSourcePos(startLoc.index);
        return node.returnType && this.match(15) && this.tsIsArrowReturnTypeRestrictedAt(arrowStartPos) && this.tsArrowReturnTypeAt.set(arrowStartPos, node.returnType.start), this.expect(15), node;
      });
      if (!res) return;
      let startPos = this.offsetToSourcePos(startLoc.index), parse2 = () => res.returnType && this.tsIsArrowReturnTypeRestrictedAt(startPos) ? this.tsParseWithDeferredArrowErrors(() => super.parseArrowExpression(res, null, !0)) : super.parseArrowExpression(res, null, !0);
      return this.tsIsArrowReturnTypeRestrictedAt(startPos) ? this.tsParseWithRestrictedArrowReturnType(parse2, this.hasPlugin("jsx") || this.state.tsArrowReturnTypeAllowed) : parse2();
    }
    tsParseTypeArgumentsInExpression() {
      if (this.reScan_lt() === 43)
        return this.tsParseTypeArguments();
    }
    tsParseTypeArguments() {
      let node = this.startNode();
      return node.params = this.tsInType(() => this.tsInTopLevelContext(() => (this.expect(43), this.tsParseDelimitedList("TypeParametersOrArguments", this.tsParseType)))), node.params.length === 0 ? this.raise(TSErrors.EmptyTypeArguments, node) : !this.state.inType && this.curContext() === types.brace && this.reScan_lt_gt(), this.expect(44), this.finishNode(node, "TSTypeParameterInstantiation");
    }
    tsIsDeclarationStart() {
      return tokenIsTSDeclarationStart(this.state.type);
    }
    isExportDefaultSpecifier() {
      return this.tsIsDeclarationStart() ? !1 : super.isExportDefaultSpecifier();
    }
    parseBindingElement(flags, decorators) {
      let startLoc = decorators.length ? null : this.state.startLoc, modified = {};
      this.tsParseModifiers(BindingElementModifiers, void 0, modified);
      let accessibility = modified.accessibility, override = modified.override, readonly = modified.readonly;
      !(flags & 4) && (accessibility || readonly || override) && this.raise(TSErrors.UnexpectedParameterModifier, startLoc || decorators[0]);
      let startLoc2 = this.state.startLoc, left = this.parseMaybeDefault(startLoc2);
      flags & 2 && this.parseFunctionParamType(left);
      let elt = this.parseMaybeDefault(startLoc2, left);
      if (accessibility || readonly || override) {
        let pp = startLoc ? this.startNodeAt(startLoc) : this.startNodeAtNode(decorators[0]);
        return decorators.length && (pp.decorators = decorators), accessibility && (pp.accessibility = accessibility), readonly && (pp.readonly = readonly), override && (pp.override = override), elt.type !== "Identifier" && elt.type !== "AssignmentPattern" && this.raise(TSErrors.UnsupportedParameterPropertyKind, startLoc || decorators[0]), pp.parameter = elt, this.finishNode(pp, "TSParameterProperty");
      }
      return decorators.length && (left.decorators = decorators), elt;
    }
    isSimpleParameter(node) {
      return node.type === "TSParameterProperty" && super.isSimpleParameter(node.parameter) || super.isSimpleParameter(node);
    }
    tsDisallowOptionalPattern(node) {
      for (let param of node.params)
        param.type !== "Identifier" && param.optional && !this.state.isAmbientContext && this.raise(TSErrors.PatternIsOptional, param);
    }
    setArrowFunctionParameters(node, params, trailingCommaLoc) {
      super.setArrowFunctionParameters(node, params, trailingCommaLoc), this.tsDisallowOptionalPattern(node);
    }
    parseFunctionBodyAndFinish(node, type, isMethod = !1) {
      this.match(10) && (node.returnType = this.tsParseTypeOrTypePredicateAnnotation(10));
      let bodilessType = type === "FunctionDeclaration" ? "TSDeclareFunction" : type === "ClassMethod" || type === "ClassPrivateMethod" ? "TSDeclareMethod" : void 0;
      if (bodilessType && !this.match(2) && this.isLineTerminator()) {
        if (bodilessType === "TSDeclareMethod" && node.kind === "constructor")
          for (let param of node.params)
            param.type === "TSParameterProperty" ? this.raise(TSErrors.UnexpectedParameterModifier, param) : param.type === "AssignmentPattern" && this.raise(TSErrors.UnexpectedParameterInitializer, param);
        else
          for (let param of node.params)
            param.type === "AssignmentPattern" && this.raise(TSErrors.UnexpectedParameterInitializer, param);
        return this.finishNode(node, bodilessType);
      }
      return bodilessType && this.state.isAmbientContext && (this.raise(TSErrors.DeclareFunctionHasImplementation, this.state.startLoc), bodilessType === "TSDeclareFunction" && node.declare) ? super.parseFunctionBodyAndFinish(node, bodilessType, isMethod) : (this.tsDisallowOptionalPattern(node), super.parseFunctionBodyAndFinish(node, type, isMethod));
    }
    registerFunctionStatementId(node) {
      !node.body && node.id ? this.checkIdentifier(node.id, 1024) : super.registerFunctionStatementId(node);
    }
    tsCheckForInvalidTypeCasts(items) {
      items.forEach((node) => {
        node?.type === "TSTypeCastExpression" && this.raise(TSErrors.UnexpectedTypeAnnotation, node.typeAnnotation);
      });
    }
    toReferencedList(exprList, isInParens) {
      return this.tsCheckForInvalidTypeCasts(exprList), exprList;
    }
    parseArrayLike(close, refExpressionErrors) {
      let node = super.parseArrayLike(close, refExpressionErrors);
      return node.type === "ArrayExpression" && this.tsCheckForInvalidTypeCasts(node.elements), node;
    }
    parseSubscript(base, startLoc, noCalls, state) {
      if (!this.hasPrecedingLineBreak() && this.match(31)) {
        this.state.canStartJSXElement = !1, this.next();
        let nonNullExpression = this.startNodeAt(startLoc);
        return nonNullExpression.expression = base, this.finishNode(nonNullExpression, "TSNonNullExpression");
      }
      let isOptionalCall = !1;
      if (this.match(14) && this.lookaheadCharCode() === 60) {
        if (noCalls)
          return state.stop = !0, base;
        state.optionalChainMember = isOptionalCall = !0, this.next();
      }
      if (this.match(43) || this.match(47)) {
        let missingParenErrorLoc, parsingAsyncArrow = !0, parseAttempt = () => {
          if (!noCalls && this.atPossibleAsyncArrow(base)) {
            let asyncArrowFn = this.tsTryParseGenericAsyncArrowFunction(startLoc);
            if (asyncArrowFn)
              return state.stop = !0, asyncArrowFn;
          }
          parsingAsyncArrow = !1;
          let typeArguments = this.tsParseTypeArgumentsInExpression();
          if (!typeArguments) return;
          if (isOptionalCall && !this.match(6)) {
            missingParenErrorLoc = this.state.curPosition();
            return;
          }
          if (tokenIsTemplate(this.state.type)) {
            let result2 = super.parseTaggedTemplateExpression(base, startLoc, state);
            return result2.typeArguments = typeArguments, result2;
          }
          if (!noCalls && this.eat(6)) {
            let node2 = this.startNodeAt(startLoc);
            return node2.callee = base, node2.arguments = this.parseCallExpressionArguments(), this.tsCheckForInvalidTypeCasts(node2.arguments), node2.typeArguments = typeArguments, state.optionalChainMember && (node2.optional = isOptionalCall), this.finishCallExpression(node2, state.optionalChainMember);
          }
          let tokenType = this.state.type;
          if (tokenType === 44 || tokenType === 48 || tokenType !== 6 && tokenType !== 90 && tokenType !== 119 && tokenCanStartExpression(tokenType) && !this.hasPrecedingLineBreak())
            return;
          let node = this.startNodeAt(startLoc);
          return node.expression = base, node.typeArguments = typeArguments, this.finishNode(node, "TSInstantiationExpression");
        }, attempt = this.tryParse((abort) => parseAttempt() || abort());
        if (attempt.thrown && parsingAsyncArrow && this.tsShouldKeepArrowErrorAt(attempt.error, this.offsetToSourcePos(startLoc.index)))
          throw attempt.error;
        let result = attempt.node;
        if (result && attempt.error && (this.state = attempt.failState), missingParenErrorLoc && this.unexpected(missingParenErrorLoc, 6), result)
          return result.type === "TSInstantiationExpression" && ((this.match(12) || this.match(14) && this.lookaheadCharCode() !== 40) && this.raise(TSErrors.InvalidPropertyAccessAfterInstantiationExpression, this.state.startLoc), !this.match(12) && !this.match(14) && (result.expression = super.stopParseSubscript(base, state))), result;
      }
      return super.parseSubscript(base, startLoc, noCalls, state);
    }
    parseNewCallee(node) {
      super.parseNewCallee(node);
      let {
        callee
      } = node;
      callee.type === "TSInstantiationExpression" && !callee.extra?.parenthesized && (node.typeArguments = callee.typeArguments, node.callee = callee.expression);
    }
    parseExprOpSuffix(left, leftStartLoc, minPrec) {
      let isSatisfies;
      if (tokenOperatorPrecedence(54) > minPrec && !this.hasPrecedingLineBreak() && (this.isContextual(90) || (isSatisfies = this.isContextual(119)))) {
        let node = this.startNodeAt(leftStartLoc);
        node.expression = left, node.typeAnnotation = this.tsInType(() => (this.next(), this.match(71) ? (isSatisfies && this.raise(Errors.UnexpectedKeyword, this.state.startLoc, {
          keyword: "const"
        }), this.tsParseTypeReference()) : this.tsParseType()));
        let result = this.finishNode(node, isSatisfies ? "TSSatisfiesExpression" : "TSAsExpression");
        return this.reScan_lt_gt(), result;
      }
      return super.parseExprOpSuffix(left, leftStartLoc, minPrec);
    }
    checkReservedWord(word, startLoc, checkKeywords, isBinding) {
      this.state.isAmbientContext || super.checkReservedWord(word, startLoc, checkKeywords, isBinding);
    }
    checkDuplicateExports() {
    }
    isPotentialImportPhase(isExport) {
      if (super.isPotentialImportPhase(isExport)) return !0;
      if (this.isContextual(129)) {
        let ch = this.lookaheadCharCode();
        return isExport ? ch === 123 || ch === 42 : ch !== 61;
      }
      return !isExport && this.isContextual(83);
    }
    applyImportPhase(node, isExport, phase, loc) {
      super.applyImportPhase(node, isExport, phase, loc), isExport ? node.exportKind = phase === "type" ? "type" : "value" : node.importKind = phase === "type" || phase === "typeof" ? phase : "value";
    }
    parseImport(node) {
      if (this.match(133))
        return node.importKind = "value", this.scope.inTSNamespace && this.raise(TSErrors.ImportInTSNamespace, node), super.parseImport(node);
      let importNode;
      if (tokenIsIdentifier(this.state.type) && this.lookaheadCharCode() === 61) {
        node.importKind = "value";
        let result = this.tsParseImportEqualsDeclaration(node);
        return this.scope.inTSNamespace && result.moduleReference.type === "TSExternalModuleReference" && this.raise(TSErrors.ImportInTSNamespace, node), result;
      } else if (this.isContextual(129)) {
        let maybeDefaultIdentifier = this.parseMaybeImportPhase(node, !1);
        if (this.lookaheadCharCode() === 61)
          return this.scope.inTSNamespace && this.raise(TSErrors.ImportInTSNamespace, node), this.tsParseImportEqualsDeclaration(node, maybeDefaultIdentifier);
        importNode = super.parseImportSpecifiersAndAfter(node, maybeDefaultIdentifier);
      } else
        importNode = super.parseImport(node);
      return importNode.importKind === "type" && importNode.specifiers.length > 1 && importNode.specifiers[0].type === "ImportDefaultSpecifier" ? this.raise(TSErrors.TypeImportCannotSpecifyDefaultAndNamed, importNode) : this.scope.inTSNamespace && this.raise(TSErrors.ImportInTSNamespace, importNode), importNode;
    }
    parseExport(node, decorators) {
      if (this.match(79)) {
        let nodeImportEquals = this.startNode();
        this.next();
        let maybeDefaultIdentifier = null;
        this.isContextual(129) && this.isPotentialImportPhase(!1) ? maybeDefaultIdentifier = this.parseMaybeImportPhase(nodeImportEquals, !1) : nodeImportEquals.importKind = "value";
        let declaration = this.tsParseImportEqualsDeclaration(nodeImportEquals, maybeDefaultIdentifier, 5120);
        return node.attributes = [], node.declaration = declaration, node.exportKind = "value", node.source = null, node.specifiers = [], this.finishNode(node, "ExportNamedDeclaration");
      } else if (this.eat(25)) {
        let assign = node;
        return assign.expression = super.parseExpression(), this.semicolon(), this.sawUnambiguousESM = !0, this.scope.inTSNamespace && this.raise(TSErrors.ExportAssignmentInTSNamespace, assign), this.finishNode(assign, "TSExportAssignment");
      } else if (this.eatContextual(90)) {
        let decl = node;
        return this.expectContextual(127), decl.id = this.parseIdentifier(), this.checkIdentifier(decl.id, 8201), this.semicolon(), this.scope.inTSNamespace && this.raise(TSErrors.NamespaceExportInTSNamespace, decl), this.finishNode(decl, "TSNamespaceExportDeclaration");
      } else {
        let result = super.parseExport(node, decorators);
        return this.scope.inTSNamespace && (result.type !== "ExportNamedDeclaration" || result.source || !result.declaration && !this.state.isAmbientContext) && this.raise(TSErrors.ExportInTSNamespace, result), result;
      }
    }
    isAbstractClass() {
      return this.isContextual(123) && this.isLookaheadContextual("class");
    }
    parseExportDefaultExpression() {
      if (this.isAbstractClass()) {
        let cls = this.startNode();
        return this.next(), cls.abstract = !0, this.parseClass(cls, !0, !0);
      }
      if (this.match(128)) {
        let result = this.tsParseInterfaceDeclaration(this.startNode());
        if (result) return result;
      }
      return super.parseExportDefaultExpression();
    }
    parseVarStatement(node, kind, allowMissingInitializer = !1) {
      let {
        isAmbientContext
      } = this.state, declaration = super.parseVarStatement(node, kind, allowMissingInitializer || isAmbientContext);
      if (isAmbientContext && !node.declare && (kind === "using" || kind === "await using"))
        return this.raiseOverwrite(TSErrors.UsingDeclarationInAmbientContext, node, kind), declaration;
      for (let declarator of declaration.declarations) {
        let {
          id,
          init,
          definite
        } = declarator;
        definite && (init ? this.raise(TSErrors.DeclaratorDefiniteAssertionWithInitializer, id) : id.typeAnnotation || this.raise(TSErrors.DeclaratorDefiniteAssertionRequiresTypeAnnotation, id)), isAmbientContext && init && (kind === "var" || kind === "let" || id.typeAnnotation ? this.raise(TSErrors.InitializerNotAllowedInAmbientContext, init) : isValidAmbientConstInitializer(init, this.hasPlugin("estree")) || this.raise(TSErrors.ConstInitializerMustBeStringOrNumericLiteralOrLiteralEnumReference, init));
      }
      return declaration;
    }
    parseStatementContent(flags, decorators) {
      let allowDeclaration = !!(flags & 2);
      if (!this.state.containsEsc)
        switch (this.state.type) {
          case 71: {
            if (this.isLookaheadContextual("enum")) {
              let node = this.startNode();
              return this.next(), this.tsParseEnumDeclaration(node, {
                const: !0
              });
            }
            break;
          }
          case 123:
          case 124: {
            if (this.nextTokenIsIdentifierAndNotTSRelationalOperatorOnSameLine()) {
              let token = this.state.type, node = this.startNode();
              this.next();
              let declaration = token === 124 ? this.tsTryParseDeclare(node) : this.tsParseAbstractDeclaration(node, decorators);
              return declaration ? (token === 124 && (declaration.declare = !0), declaration) : (node.expression = this.createIdentifier(this.startNodeAtNode(node), token === 124 ? "declare" : "abstract"), this.semicolon(!1), this.finishNode(node, "ExpressionStatement"));
            }
            break;
          }
          case 125:
            return this.tsParseEnumDeclaration(this.startNode());
          case 111: {
            if (this.lookaheadCharCode() === 123) {
              let node = this.startNode();
              return this.tsParseAmbientExternalModuleDeclaration(node);
            }
            break;
          }
          case 128: {
            let result = this.tsParseInterfaceDeclaration(this.startNode());
            if (result)
              return allowDeclaration || this.raise(TSErrors.UnexpectedTypeDeclaration, result, "interface"), result;
            break;
          }
          case 126: {
            if (this.nextTokenIsStringLiteralOnSameLine()) {
              let node = this.startNode();
              return this.next(), this.tsParseDeclaration(node, 126, !1, decorators);
            } else if (this.nextTokenIsIdentifierOnSameLine()) {
              this.raise(TSErrors.InlineModuleDeclarationMustUseString, this.state.startLoc);
              let node = this.startNode();
              return this.next(), this.tsParseDeclaration(node, 127, !1, decorators);
            }
            break;
          }
          case 127: {
            if (this.nextTokenIsIdentifierOnSameLine()) {
              let node = this.startNode();
              return this.next(), this.tsParseDeclaration(node, 127, !1, decorators);
            }
            break;
          }
          case 129: {
            if (this.nextTokenIsIdentifierOnSameLine()) {
              let node = this.startNode();
              return allowDeclaration || this.raise(TSErrors.UnexpectedTypeDeclaration, node, "type"), this.next(), this.tsParseTypeAliasDeclaration(node);
            }
            break;
          }
        }
      return super.parseStatementContent(flags, decorators);
    }
    parseAccessModifier() {
      return this.tsParseModifier(AccessModifiers);
    }
    tsHasSomeModifiers(member, modifiers) {
      return modifiers.some((modifier) => tsIsAccessModifier(modifier) ? member.accessibility === modifier : !!member[modifier]);
    }
    tsIsStartOfStaticBlocks() {
      return this.isContextual(103) && this.lookaheadCharCode() === 123;
    }
    parseClassMember(classBody, member, state) {
      this.tsParseModifiers(ClassMemberModifiers, TSErrors.InvalidModifierOnTypeParameterPositions, member, !0);
      let callParseClassMemberWithIsStatic = () => {
        this.tsIsStartOfStaticBlocks() ? (this.next(), this.next(), this.tsHasSomeModifiers(member, ["declare", "private", "public", "protected", "override", "abstract", "readonly", "static"]) && this.raise(TSErrors.StaticBlockCannotHaveModifier, this.state.curPosition()), super.parseClassStaticBlock(classBody, member)) : this.parseClassMemberWithIsStatic(classBody, member, state, !!member.static);
      };
      member.declare ? this.tsInAmbientContext(callParseClassMemberWithIsStatic) : callParseClassMemberWithIsStatic(), member.decorators && member.decorators.length > 0 && !this.hasPlugin("decorators-legacy") && (member.type === "TSAbstractMethodDefinition" || member.type === "TSDeclareMethod" ? this.raise(TSErrors.DecoratorAbstractMethod, member, {
        kind: "abstract method"
      }) : (member.type === "ClassProperty" && member.abstract || member.type === "ClassProperty" && member.declare || member.type === "TSAbstractPropertyDefinition" || member.type === "PropertyDefinition" && member.declare) && this.raise(TSErrors.DecoratorAbstractMethod, member, {
        kind: member.declare ? "declare field" : "abstract field"
      }));
    }
    parseClassMemberWithIsStatic(classBody, member, state, isStatic) {
      let idx = this.tsTryParseIndexSignature(member);
      if (idx) {
        classBody.body.push(idx), member.abstract && this.raise(TSErrors.IndexSignatureHasAbstract, member), member.accessibility && this.raise(TSErrors.IndexSignatureHasAccessibility, member, {
          modifier: member.accessibility
        }), member.declare && this.raise(TSErrors.IndexSignatureHasDeclare, member), member.override && this.raise(TSErrors.IndexSignatureHasOverride, member);
        return;
      }
      !this.state.inAbstractClass && member.abstract && this.raise(TSErrors.NonAbstractClassHasAbstractMethod, member), member.override && (state.hadSuperClass || this.raise(TSErrors.OverrideNotInSubClass, member)), super.parseClassMemberWithIsStatic(classBody, member, state, isStatic);
    }
    parsePostMemberNameModifiers(methodOrProp) {
      this.eat(13) && (methodOrProp.optional = !0), methodOrProp.readonly && this.match(6) && this.raise(TSErrors.ClassMethodHasReadonly, methodOrProp), methodOrProp.declare && this.match(6) && this.raise(TSErrors.ClassMethodHasDeclare, methodOrProp);
    }
    shouldParseExportDeclaration() {
      return this.tsIsDeclarationStart() ? !0 : super.shouldParseExportDeclaration();
    }
    parseConditional(expr, startLoc, refExpressionErrors) {
      if (!this.match(13)) return expr;
      if (refExpressionErrors != null) {
        let nextCh = this.lookaheadCharCode();
        if (nextCh === 44 || nextCh === 61 || nextCh === 58 || nextCh === 41)
          return this.setOptionalParametersError(refExpressionErrors), expr;
      }
      let startPos = this.offsetToSourcePos(startLoc.index), isRestricted = this.tsIsArrowReturnTypeRestrictedAt(startPos), allowsReturnType = isRestricted && this.state.tsArrowReturnTypeAllowed;
      this.next();
      let node = this.startNodeAt(startLoc);
      return node.test = expr, node.consequent = this.tsParseWithRestrictedArrowReturnType(() => this.parseMaybeAssignAllowIn()), this.expect(10), node.alternate = isRestricted ? this.tsParseWithRestrictedArrowReturnType(() => this.parseMaybeAssign(), allowsReturnType) : this.parseMaybeAssign(), this.finishNode(node, "ConditionalExpression");
    }
    tsIsArrowReturnTypeRestrictedAt(sourcePos) {
      return this.state.tsArrowReturnTypeRestrictionAt === sourcePos;
    }
    tsRestrictArrowReturnTypeAt(sourcePos, allowsReturnType, genericParams = !1) {
      this.state.tsArrowReturnTypeRestrictionAt = sourcePos, this.state.tsArrowReturnTypeAllowed = allowsReturnType, this.state.tsGenericArrowParams = genericParams;
    }
    tsParseWithRestrictedArrowReturnType(parse2, allowsReturnType = !1, genericParams = !1) {
      let oldAllowed = this.state.tsArrowReturnTypeAllowed, oldGeneric = this.state.tsGenericArrowParams, oldStart = this.state.tsArrowReturnTypeRestrictionAt;
      this.tsRestrictArrowReturnTypeAt(this.state.start, allowsReturnType, genericParams);
      let result = parse2();
      return this.state.tsArrowReturnTypeRestrictionAt = oldStart, this.state.tsArrowReturnTypeAllowed = oldAllowed, this.state.tsGenericArrowParams = oldGeneric, result;
    }
    parseParenItem(node, startLoc) {
      let newNode = super.parseParenItem(node, startLoc);
      if (this.eat(13) && (newNode.optional = !0, this.resetEndLocation(node)), this.match(10)) {
        let typeCastNode = this.startNodeAt(startLoc);
        return typeCastNode.expression = node, typeCastNode.typeAnnotation = this.tsParseTypeAnnotation(), this.finishNode(typeCastNode, "TSTypeCastExpression");
      }
      return node;
    }
    parseExportDeclaration(node) {
      if (!this.state.isAmbientContext && this.isContextual(124))
        return this.tsInAmbientContext(() => this.parseExportDeclaration(node));
      let startLoc = this.state.startLoc, isDeclare = this.eatContextual(124);
      if (isDeclare && (this.isContextual(124) || !this.shouldParseExportDeclaration()))
        throw this.raise(TSErrors.ExpectedAmbientAfterExportDeclare, this.state.startLoc);
      let declaration = tokenIsIdentifier(this.state.type) && this.tsTryParseExportDeclaration() || super.parseExportDeclaration(node);
      return declaration ? ((declaration.type === "TSInterfaceDeclaration" || declaration.type === "TSTypeAliasDeclaration" || isDeclare) && (node.exportKind = "type"), isDeclare && declaration.type !== "TSImportEqualsDeclaration" && (this.resetStartLocation(declaration, startLoc), declaration.declare = !0), declaration) : null;
    }
    parseClassId(node, isStatement, optionalId, bindingType) {
      if ((!isStatement || optionalId) && this.isContextual(112)) {
        node.id = null;
        return;
      }
      super.parseClassId(node, isStatement, optionalId, node.declare ? 1024 : 8331);
      let typeParameters = this.tsTryParseTypeParameters(parseInOutConstTypeParameter);
      typeParameters && (node.typeParameters = typeParameters);
    }
    parseClassPropertyAnnotation(node) {
      node.optional || (this.eat(31) ? node.definite = !0 : this.eat(13) && (node.optional = !0));
      let type = this.tsTryParseTypeAnnotation();
      type && (node.typeAnnotation = type), node.definite && (this.match(25) ? this.raise(TSErrors.DeclaratorDefiniteAssertionWithInitializer, node) : type || this.raise(TSErrors.DeclaratorDefiniteAssertionRequiresTypeAnnotation, node));
    }
    parseClassProperty(node) {
      if (this.parseClassPropertyAnnotation(node), this.state.isAmbientContext && !(node.readonly && !node.typeAnnotation) && this.match(25) && this.raise(TSErrors.DeclareClassFieldHasInitializer, this.state.startLoc), node.abstract && this.match(25)) {
        let {
          key
        } = node;
        this.raise(TSErrors.AbstractPropertyHasInitializer, this.state.startLoc, {
          propertyName: key.type === "Identifier" && !node.computed ? key.name : `[${this.input.slice(this.offsetToSourcePos(key.start), this.offsetToSourcePos(key.end))}]`
        });
      }
      return super.parseClassProperty(node);
    }
    parseClassPrivateProperty(node) {
      return node.abstract && this.raise(TSErrors.PrivateElementHasAbstract, node), node.accessibility && this.raise(TSErrors.PrivateElementHasAccessibility, node, {
        modifier: node.accessibility
      }), this.parseClassPropertyAnnotation(node), super.parseClassPrivateProperty(node);
    }
    parseClassAccessorProperty(node) {
      return this.parseClassPropertyAnnotation(node), node.optional && this.raise(TSErrors.AccessorCannotBeOptional, node), super.parseClassAccessorProperty(node);
    }
    pushClassMethod(classBody, method, isGenerator, isAsync, isConstructor, allowsDirectSuper) {
      let typeParameters = this.tsTryParseTypeParameters(parseConstTypeParameter);
      typeParameters && isConstructor && this.raise(TSErrors.ConstructorHasTypeParameters, typeParameters);
      let {
        declare = !1,
        kind
      } = method;
      declare && (kind === "get" || kind === "set") && this.raise(TSErrors.DeclareAccessor, method, {
        kind
      }), typeParameters && (method.typeParameters = typeParameters), super.pushClassMethod(classBody, method, isGenerator, isAsync, isConstructor, allowsDirectSuper);
    }
    pushClassPrivateMethod(classBody, method, isGenerator, isAsync) {
      let typeParameters = this.tsTryParseTypeParameters(parseConstTypeParameter);
      typeParameters && (method.typeParameters = typeParameters), super.pushClassPrivateMethod(classBody, method, isGenerator, isAsync);
    }
    declareClassPrivateMethodInScope(node, kind) {
      node.type !== "TSDeclareMethod" && (node.type === "MethodDefinition" && node.value.body == null || super.declareClassPrivateMethodInScope(node, kind));
    }
    parseClassSuper(node) {
      if (super.parseClassSuper(node), node.superClass)
        if (node.superClass.type === "TSInstantiationExpression") {
          let tsInstantiationExpression = node.superClass, superClass2 = tsInstantiationExpression.expression;
          this.takeSurroundingComments(superClass2, superClass2.start, superClass2.end);
          let superTypeArguments = tsInstantiationExpression.typeArguments;
          this.takeSurroundingComments(superTypeArguments, superTypeArguments.start, superTypeArguments.end), node.superClass = superClass2, node.superTypeArguments = superTypeArguments;
        } else (this.match(43) || this.match(47)) && (node.superTypeArguments = this.tsParseTypeArgumentsInExpression());
      this.eatContextual(112) && (node.implements = this.tsParseHeritageClause("implements"));
    }
    parseObjPropValue(prop, startLoc, isGenerator, isAsync, isPattern, isAccessor, refExpressionErrors) {
      let typeParameters = this.tsTryParseTypeParameters(parseConstTypeParameter);
      return typeParameters && (prop.typeParameters = typeParameters), super.parseObjPropValue(prop, startLoc, isGenerator, isAsync, isPattern, isAccessor, refExpressionErrors);
    }
    parseFunctionParams(node, isConstructor) {
      let typeParameters = this.tsTryParseTypeParameters(parseConstTypeParameter);
      typeParameters && (node.typeParameters = typeParameters), super.parseFunctionParams(node, isConstructor);
    }
    parseVarId(decl, kind) {
      super.parseVarId(decl, kind), decl.id.type === "Identifier" && !this.hasPrecedingLineBreak() && this.eat(31) && (decl.definite = !0);
      let type = this.tsTryParseTypeAnnotation();
      type && (decl.id.typeAnnotation = type, this.resetEndLocation(decl.id));
    }
    parseMaybeAssign(refExpressionErrors, isParenItem) {
      let startPos = this.state.start;
      if (!this.tsIsArrowReturnTypeRestrictedAt(startPos))
        return this.tsParseMaybeAssign(refExpressionErrors, isParenItem);
      let oldStart = this.state.tsArrowReturnTypeRestrictionAt, oldAllowed = this.state.tsArrowReturnTypeAllowed, oldGeneric = this.state.tsGenericArrowParams, node = this.match(6) || this.match(43) || this.isContextual(92) ? this.tsParseMaybeArrowWithRestrictedReturnType(startPos, refExpressionErrors, isParenItem) : this.tsParseMaybeAssign(refExpressionErrors, isParenItem);
      return this.state.tsArrowReturnTypeRestrictionAt = oldStart, this.state.tsArrowReturnTypeAllowed = oldAllowed, this.state.tsGenericArrowParams = oldGeneric, node;
    }
    tsParseWithDeferredArrowErrors(parse2) {
      if (this.optionFlags & 4096) return parse2();
      this.optionFlags |= 4096;
      try {
        return parse2();
      } finally {
        this.optionFlags &= -4097;
      }
    }
    tsShouldKeepArrowErrorAt(error, startPos) {
      if (!this.tsIsArrowReturnTypeRestrictedAt(startPos)) return !1;
      let returnTypeStart = this.tsArrowReturnTypeAt.get(startPos);
      return returnTypeStart !== void 0 && !tsIsInvalidArrowParamsError(error, returnTypeStart);
    }
    tsArrowReturnTypeAt = /* @__PURE__ */ new Map();
    tsParseMaybeArrowWithRestrictedReturnType(startPos, refExpressionErrors, isParenItem) {
      if (!this.noArrowAt.has(startPos)) {
        let allowsReturnType = this.state.tsArrowReturnTypeAllowed, parse2 = () => this.tsParseMaybeAssign(refExpressionErrors, isParenItem), state = this.state.clone(), {
          tokensLength
        } = state;
        this.tsArrowReturnTypeAt.delete(startPos);
        let result = this.tryParse(parse2, state), returnTypeStart = this.tsArrowReturnTypeAt.get(startPos);
        if (result.thrown && returnTypeStart !== void 0 && !tsIsInvalidArrowParamsError(result.error, returnTypeStart) && !(this.optionFlags & 4096)) {
          state = this.state.clone(), this.optionFlags |= 4096;
          try {
            result = this.tryParse(parse2, state);
          } finally {
            this.optionFlags &= -4097;
          }
        }
        if (result.thrown) {
          if (!this.tsArrowReturnTypeAt.has(startPos)) throw result.error;
        } else {
          result.error && (this.state = result.failState);
          let node = result.node;
          if (node.type !== "ArrowFunctionExpression" || !node.returnType || node.extra?.parenthesized)
            return node;
          let {
            start
          } = node.returnType, hasInvalidParams = result.error != null && this.state.errors.slice(state.errors.length).some((error) => tsIsInvalidArrowParamsError(error, start)), isUnambiguous = node.typeParameters ? this.hasPlugin("jsx") : tsHasUnambiguousArrowParams(node.params);
          if (!hasInvalidParams && (allowsReturnType || this.match(10)) || isUnambiguous && !(hasInvalidParams && node.async)) {
            if (result.error && !(this.optionFlags & 4096))
              throw result.error;
            return node;
          }
        }
        this.noArrowAt.add(startPos), this.state = state, this.state.tokensLength = tokensLength;
      }
      return this.tsParseMaybeAssign(refExpressionErrors, isParenItem);
    }
    tsParseMaybeAssign(refExpressionErrors, isParenItem) {
      let state, jsx2, typeCast;
      if (this.hasPlugin("jsx") && (this.match(141) || this.match(43))) {
        if (state = this.state.clone(), jsx2 = this.tryParse(() => super.parseMaybeAssign(refExpressionErrors, isParenItem), state), !jsx2.error) return jsx2.node;
        let {
          context
        } = this.state, currentContext = context[context.length - 1];
        (currentContext === types.j_oTag || currentContext === types.j_expr) && context.pop();
      }
      if (!jsx2?.error && !this.match(43))
        return super.parseMaybeAssign(refExpressionErrors, isParenItem);
      (!state || state === this.state) && (state = this.state.clone());
      let typeParameters, arrow = this.tryParse((abort) => {
        let startPos = this.state.start;
        this.noArrowAt.has(startPos) && abort();
        let allowsReturnType = !this.match(43) || this.state.tsArrowReturnTypeAllowed, isRestricted = this.tsIsArrowReturnTypeRestrictedAt(startPos);
        typeParameters = this.tsParseTypeParameters(parseConstTypeParameter);
        let expr;
        if (isRestricted) {
          let paramsStartPos = this.state.start;
          this.tsArrowReturnTypeAt.delete(paramsStartPos);
          try {
            expr = this.tsParseWithRestrictedArrowReturnType(() => super.parseMaybeAssign(refExpressionErrors, isParenItem), allowsReturnType, !0);
          } finally {
            let returnTypeStart = this.tsArrowReturnTypeAt.get(paramsStartPos);
            returnTypeStart !== void 0 && this.tsArrowReturnTypeAt.set(startPos, returnTypeStart);
          }
        } else
          expr = super.parseMaybeAssign(refExpressionErrors, isParenItem);
        if ((expr.type !== "ArrowFunctionExpression" || expr.extra?.parenthesized) && abort(), typeParameters?.params.length !== 0 && this.resetStartLocationFromNode(expr, typeParameters), expr.typeParameters = typeParameters, this.hasPlugin("jsx") && expr.typeParameters.params.length === 1 && !expr.typeParameters.extra?.trailingComma) {
          let parameter = expr.typeParameters.params[0];
          !parameter.constraint && !parameter.default && this.raise(TSErrors.SingleTypeParameterWithoutTrailingComma, this.optionFlags & 256 ? createPositionWithColumnOffset(parameter.loc.end, 1) : parameter, {
            typeParameterName: parameter.name.name
          });
        }
        return expr;
      }, state);
      if (jsx2 && arrow.node && arrow.error && !(this.optionFlags & 4096))
        throw arrow.error;
      if (arrow.error && this.tsShouldKeepArrowErrorAt(arrow.error, state.start)) {
        if (!arrow.node) throw arrow.error;
        return this.state = arrow.failState, typeParameters && this.reportReservedArrowTypeParam(typeParameters), arrow.node;
      }
      if (!arrow.error && !arrow.aborted)
        return typeParameters && this.reportReservedArrowTypeParam(typeParameters), arrow.node;
      if (!jsx2 && (assert(!this.hasPlugin("jsx")), typeCast = this.tryParse(() => super.parseMaybeAssign(refExpressionErrors, isParenItem), state), !typeCast.error))
        return typeCast.node;
      if (jsx2?.node)
        return this.state = jsx2.failState, jsx2.node;
      if (arrow.node)
        return this.state = arrow.failState, typeParameters && this.reportReservedArrowTypeParam(typeParameters), arrow.node;
      if (typeCast?.node)
        return this.state = typeCast.failState, typeCast.node;
      throw jsx2?.error || arrow.error || typeCast?.error;
    }
    reportReservedArrowTypeParam(node) {
      node.params.length === 1 && !node.params[0].constraint && !node.extra?.trailingComma && this.getPluginOption("typescript", "disallowAmbiguousJSXLike") && this.raise(TSErrors.ReservedArrowTypeParam, node);
    }
    parseMaybeUnary(refExpressionErrors, sawUnary) {
      return !this.hasPlugin("jsx") && this.match(43) ? this.tsParseTypeAssertion() : super.parseMaybeUnary(refExpressionErrors, sawUnary);
    }
    parseArrow(node) {
      if (this.match(10)) {
        let startPos = this.offsetToSourcePos(node.start);
        if (this.noArrowAt.has(startPos)) return;
        let returnTypeStart = this.sourceToOffsetPos(this.state.start), result = this.tryParse((abort) => {
          let returnType = this.tsParseTypeOrTypePredicateAnnotation(10);
          return (this.canInsertSemicolon() || !this.match(15)) && abort(), returnType;
        });
        if (result.aborted) return;
        result.thrown || (result.error && (this.state = result.failState), node.returnType = result.node, this.tsIsArrowReturnTypeRestrictedAt(startPos) && this.tsArrowReturnTypeAt.set(startPos, returnTypeStart));
      }
      return super.parseArrow(node);
    }
    parseFunctionParamType(param) {
      this.eat(13) && (param.optional = !0);
      let type = this.tsTryParseTypeAnnotation();
      return type && (param.typeAnnotation = type), this.resetEndLocation(param), param;
    }
    isAssignable(node, isBinding) {
      switch (node.type) {
        case "TSTypeCastExpression":
          return this.isAssignable(node.expression, isBinding);
        case "TSParameterProperty":
          return !0;
        default:
          return super.isAssignable(node, isBinding);
      }
    }
    toAssignable(node, isLHS = !1) {
      if (tsIsTypeCast(node)) {
        isLHS ? this.expressionScope.recordArrowParameterBindingError(TSErrors.UnexpectedTypeCastInParameter, node) : this.raiseOnce(TSErrors.UnexpectedTypeCastInParameter, node), this.toAssignable(node.expression, isLHS);
        return;
      }
      switch (node.type) {
        case "ParenthesizedExpression":
          this.toAssignableParenthesizedExpression(node, isLHS);
          break;
        case "AssignmentExpression":
          !isLHS && node.left.type === "TSTypeCastExpression" && (node.left = this.typeCastToParameter(node.left));
        default:
          super.toAssignable(node, isLHS);
      }
    }
    toAssignableParenthesizedExpression(node, isLHS) {
      tsIsTypeCast(node.expression) || node.expression.type === "ParenthesizedExpression" ? this.toAssignable(node.expression, isLHS) : super.toAssignable(node, isLHS);
    }
    checkToRestConversion(node, allowPattern) {
      tsIsTypeCast(node) ? this.checkToRestConversion(node.expression, !1) : super.checkToRestConversion(node, allowPattern);
    }
    isValidLVal(type, disallowCallExpression, isUnparenthesizedInAssign, binding) {
      switch (type) {
        case "TSTypeCastExpression":
          return !0;
        case "TSParameterProperty":
          return "parameter";
        case "TSNonNullExpression":
          return "expression";
        case "TSAsExpression":
        case "TSSatisfiesExpression":
        case "TSTypeAssertion":
          return (binding !== 64 || !isUnparenthesizedInAssign) && ["expression", !0];
        default:
          return super.isValidLVal(type, disallowCallExpression, isUnparenthesizedInAssign, binding);
      }
    }
    parseBindingAtom() {
      return this.state.type === 74 ? this.parseIdentifier(!0) : super.parseBindingAtom();
    }
    parseMaybeDecoratorArguments(expr, startLoc) {
      if (this.match(43) || this.match(47)) {
        let typeArguments = this.tsParseTypeArgumentsInExpression();
        if (this.match(6)) {
          let call = super.parseMaybeDecoratorArguments(expr, startLoc);
          return call.typeArguments = typeArguments, call;
        }
        this.unexpected(null, 6);
      }
      return super.parseMaybeDecoratorArguments(expr, startLoc);
    }
    checkCommaAfterRest(close) {
      return this.state.isAmbientContext && this.match(8) && this.lookaheadCharCode() === close ? (this.next(), !1) : super.checkCommaAfterRest(close);
    }
    isClassMethod() {
      return this.match(43) || super.isClassMethod();
    }
    isClassProperty() {
      return this.match(31) || this.match(10) || super.isClassProperty();
    }
    parseMaybeDefault(startLoc, left) {
      let node = super.parseMaybeDefault(startLoc, left);
      return node.type === "AssignmentPattern" && node.typeAnnotation && node.right.start < node.typeAnnotation.start && this.raise(TSErrors.TypeAnnotationAfterAssign, node.typeAnnotation), node;
    }
    getTokenFromCode(code2) {
      if (this.state.inType) {
        if (code2 === 62) {
          this.finishOp(44, 1);
          return;
        }
        if (code2 === 60) {
          this.finishOp(43, 1);
          return;
        }
      }
      super.getTokenFromCode(code2);
    }
    reScan_lt_gt() {
      let {
        type
      } = this.state;
      type === 43 ? (this.state.pos -= 1, this.readToken_lt()) : type === 44 && (this.state.pos -= 1, this.readToken_gt());
    }
    reScan_lt() {
      let {
        type
      } = this.state;
      return type === 47 ? (this.state.pos -= 2, this.finishOp(43, 1), 43) : type;
    }
    toAssignableListItem(exprList, index, isLHS) {
      let node = exprList[index];
      node.type === "TSTypeCastExpression" && (exprList[index] = this.typeCastToParameter(node)), super.toAssignableListItem(exprList, index, isLHS);
    }
    typeCastToParameter(node) {
      return node.expression.typeAnnotation = node.typeAnnotation, this.resetEndLocationFromNode(node.expression, node.typeAnnotation), node.expression;
    }
    shouldParseArrow(params) {
      return this.match(10) ? params.every((expr) => this.isAssignable(expr, !0)) : super.shouldParseArrow(params);
    }
    parseAsyncArrowHead(startLoc) {
      if (!this.match(10)) return super.parseAsyncArrowHead(startLoc);
      let returnTypeStart = this.sourceToOffsetPos(this.state.start), result = this.tryParse((abort) => {
        let returnType = this.tsParseTypeAnnotation();
        return this.match(15) || abort(), returnType;
      });
      if (result.aborted || result.thrown) return;
      result.error && (this.state = result.failState);
      let startPos = this.offsetToSourcePos(startLoc.index);
      this.tsIsArrowReturnTypeRestrictedAt(startPos) && this.tsArrowReturnTypeAt.set(startPos, returnTypeStart);
      let node = this.startNodeAt(startLoc);
      return node.returnType = result.node, node;
    }
    atPossibleAsyncArrow(base) {
      return super.atPossibleAsyncArrow(base) && !this.noArrowAt.has(this.offsetToSourcePos(base.start));
    }
    parseMaybeConditional(refExpressionErrors) {
      if (!this.tsIsArrowReturnTypeRestrictedAt(this.state.start))
        return super.parseMaybeConditional(refExpressionErrors);
      let allowsReturnType = this.state.tsArrowReturnTypeAllowed, expr = super.parseMaybeConditional(refExpressionErrors);
      return tokenIsAssignment(this.state.type) && this.tsRestrictArrowReturnTypeAt(this.nextTokenStart(), allowsReturnType), expr;
    }
    parseArrowExpression(node, params, isAsync, trailingCommaLoc) {
      let startPos = this.offsetToSourcePos(node.start);
      if (this.tsIsArrowReturnTypeRestrictedAt(startPos)) {
        let genericParams = this.state.tsGenericArrowParams, parse2 = () => super.parseArrowExpression(node, params, isAsync, trailingCommaLoc);
        return this.tsParseWithRestrictedArrowReturnType(genericParams && node.returnType ? () => this.tsParseWithDeferredArrowErrors(parse2) : parse2, this.state.tsArrowReturnTypeAllowed || !genericParams && tsHasUnambiguousArrowParams(params));
      }
      return super.parseArrowExpression(node, params, isAsync, trailingCommaLoc);
    }
    canHaveLeadingDecorator() {
      return super.canHaveLeadingDecorator() || this.isAbstractClass();
    }
    jsxParseOpeningElementAfterName(node) {
      if (this.match(43) || this.match(47)) {
        let typeArguments = this.tsTryParseAndCatch(() => this.tsParseTypeArgumentsInExpression());
        typeArguments && (node.typeArguments = typeArguments);
      }
      return super.jsxParseOpeningElementAfterName(node);
    }
    getGetterSetterExpectedParamCount(method) {
      let baseCount = super.getGetterSetterExpectedParamCount(method), firstParam = this.getObjectOrClassMethodParams(method)[0];
      return firstParam && this.isThisParam(firstParam) ? baseCount + 1 : baseCount;
    }
    parseCatchClauseParam() {
      let param = super.parseCatchClauseParam(), type = this.tsTryParseTypeAnnotation();
      return type && (param.typeAnnotation = type, this.resetEndLocation(param)), param;
    }
    tsInAmbientContext(cb) {
      let {
        isAmbientContext: oldIsAmbientContext,
        strict: oldStrict
      } = this.state;
      this.state.isAmbientContext = !0, this.state.strict = !1;
      try {
        return cb();
      } finally {
        this.state.isAmbientContext = oldIsAmbientContext, this.state.strict = oldStrict;
      }
    }
    parseClass(node, isStatement, optionalId) {
      let oldInAbstractClass = this.state.inAbstractClass;
      this.state.inAbstractClass = !!node.abstract;
      try {
        return super.parseClass(node, isStatement, optionalId);
      } finally {
        this.state.inAbstractClass = oldInAbstractClass;
      }
    }
    tsParseAbstractDeclaration(node, decorators) {
      if (this.match(76))
        return node.abstract = !0, this.maybeTakeDecorators(decorators, this.parseClass(node, !0, !1));
      if (this.isContextual(128))
        return this.hasFollowingLineBreak() ? null : (node.abstract = !0, this.raise(TSErrors.NonClassMethodPropertyHasAbstractModifier, node), this.tsParseInterfaceDeclaration(node));
      throw this.unexpected(null, 76);
    }
    parseMethod(node, isGenerator, isAsync, isConstructor, allowDirectSuper, type, inClassScope) {
      let method = super.parseMethod(node, isGenerator, isAsync, isConstructor, allowDirectSuper, type, inClassScope);
      if ((method.abstract || method.type === "TSAbstractMethodDefinition") && (this.hasPlugin("estree") ? method.value : method).body) {
        let {
          key
        } = method;
        this.raise(TSErrors.AbstractMethodHasImplementation, method, {
          methodName: key.type === "Identifier" && !method.computed ? key.name : `[${this.input.slice(this.offsetToSourcePos(key.start), this.offsetToSourcePos(key.end))}]`
        });
      }
      return method;
    }
    tsParseTypeParameterName() {
      return this.parseIdentifier();
    }
    shouldParseAsAmbientContext() {
      return !!this.getPluginOption("typescript", "dts");
    }
    parse() {
      return this.shouldParseAsAmbientContext() && (this.state.isAmbientContext = !0), super.parse();
    }
    getExpression() {
      return this.shouldParseAsAmbientContext() && (this.state.isAmbientContext = !0), super.getExpression();
    }
    parseExportSpecifier(node, isString, isInTypeExport, isMaybeTypeOnly) {
      return !isString && isMaybeTypeOnly ? (this.parseTypeOnlyExportSpecifier(node, isInTypeExport), this.finishNode(node, "ExportSpecifier")) : (node.exportKind = "value", super.parseExportSpecifier(node, isString, isInTypeExport, isMaybeTypeOnly));
    }
    parseImportSpecifier(specifier, importedIsString, isInTypeOnlyImport, isMaybeTypeOnly) {
      return !importedIsString && isMaybeTypeOnly ? (this.parseTypeOnlyImportSpecifier(specifier), this.finishNode(specifier, "ImportSpecifier")) : (specifier.importKind = "value", super.parseImportSpecifier(specifier, importedIsString, isInTypeOnlyImport, isMaybeTypeOnly));
    }
    checkImportSpecifier(specifier, isInTypeOnlyImport) {
      let hasTypeSpecifier = specifier.importKind === "type";
      hasTypeSpecifier && isInTypeOnlyImport && this.raise(TSErrors.TypeModifierIsUsedInTypeImports, specifier), super.checkImportSpecifier(specifier, isInTypeOnlyImport, hasTypeSpecifier || isInTypeOnlyImport ? 4098 : 4096);
    }
    parseTypeOnlyImportSpecifier(node) {
      let leftOfAs = node.imported, hasTypeSpecifier = !1;
      if (this.isContextual(90)) {
        let firstAs = this.parseIdentifier();
        if (this.isContextual(90)) {
          let secondAs = this.parseIdentifier();
          tokenIsKeywordOrIdentifier(this.state.type) ? (hasTypeSpecifier = !0, leftOfAs = firstAs, node.local = this.parseIdentifier()) : node.local = secondAs;
        } else tokenIsKeywordOrIdentifier(this.state.type) ? node.local = this.parseIdentifier() : (hasTypeSpecifier = !0, leftOfAs = firstAs);
      } else this.tsIsStartOfModuleExportName() && (hasTypeSpecifier = !0, leftOfAs = this.parseModuleExportName());
      node.imported = leftOfAs, node.importKind = hasTypeSpecifier ? "type" : "value", node.local ??= this.eatContextual(90) ? this.parseIdentifier() : this.cloneIdentifier(node.imported);
    }
    parseTypeOnlyExportSpecifier(node, isInTypeOnly) {
      let local = node.local, hasTypeSpecifier = !1;
      if (this.isContextual(90)) {
        let firstAs = this.parseIdentifier();
        if (this.isContextual(90)) {
          let secondAs = this.parseIdentifier();
          this.tsIsStartOfModuleExportName() ? (hasTypeSpecifier = !0, node.local = firstAs, node.exported = this.parseModuleExportName()) : node.exported = secondAs;
        } else this.tsIsStartOfModuleExportName() ? node.exported = this.parseModuleExportName() : (hasTypeSpecifier = !0, node.local = firstAs);
      } else this.tsIsStartOfModuleExportName() && (hasTypeSpecifier = !0, node.local = this.parseModuleExportName());
      hasTypeSpecifier && isInTypeOnly && this.raise(TSErrors.TypeModifierIsUsedInTypeExports, local), node.exportKind = hasTypeSpecifier ? "type" : "value", node.exported ??= this.eatContextual(90) ? this.parseModuleExportName() : this.isStringModuleExportName(node.local) ? this.cloneStringLiteral(node.local) : this.cloneIdentifier(node.local);
    }
    tsIsStartOfModuleExportName() {
      return tokenIsKeywordOrIdentifier(this.state.type) || this.match(133);
    }
    fillOptionalPropertiesForTSESLint(node) {
      switch (node.type) {
        case "ImportDeclaration":
          node.phase ??= null;
          return;
        case "ExpressionStatement":
          node.directive ??= void 0;
          return;
        case "RestElement":
          node.value = void 0;
        case "Identifier":
        case "ArrayPattern":
        case "AssignmentPattern":
        case "ObjectPattern":
          node.decorators ??= [], node.optional ??= !1, node.typeAnnotation ??= void 0;
          return;
        case "TSParameterProperty":
          node.accessibility ??= void 0, node.decorators ??= [], node.override ??= !1, node.readonly ??= !1, node.static ??= !1;
          return;
        case "TSEmptyBodyFunctionExpression":
          node.body = null;
        case "TSDeclareFunction":
        case "FunctionDeclaration":
        case "FunctionExpression":
        case "ClassMethod":
        case "ClassPrivateMethod":
          node.declare ??= !1, node.returnType ??= void 0, node.typeParameters ??= void 0;
          return;
        case "Property":
          node.optional ??= !1;
          return;
        case "TSMethodSignature":
        case "TSPropertySignature":
          node.optional ??= !1;
        case "TSIndexSignature":
          node.accessibility ??= void 0, node.readonly ??= !1, node.static ??= !1;
          return;
        case "TSAbstractPropertyDefinition":
        case "PropertyDefinition":
        case "TSAbstractAccessorProperty":
        case "AccessorProperty":
          node.declare ??= !1, node.definite ??= !1, node.readonly ??= !1, node.typeAnnotation ??= void 0;
        case "TSAbstractMethodDefinition":
        case "MethodDefinition":
          node.accessibility ??= void 0, node.decorators ??= [], node.override ??= !1, node.optional ??= !1;
          return;
        case "ClassExpression":
          node.id ??= null;
        case "ClassDeclaration":
          node.abstract ??= !1, node.declare ??= !1, node.decorators ??= [], node.implements ??= [], node.superTypeArguments ??= void 0, node.typeParameters ??= void 0;
          return;
        case "TSTypeAliasDeclaration":
        case "VariableDeclaration":
          node.declare ??= !1;
          return;
        case "VariableDeclarator":
          node.definite ??= !1;
          return;
        case "TSEnumDeclaration":
          node.const ??= !1, node.declare ??= !1;
          return;
        case "TSEnumMember":
          node.computed ??= !1;
          return;
        case "TSImportType":
          node.qualifier ??= null, node.options ??= null, node.typeArguments ??= null;
          return;
        case "TSInterfaceDeclaration":
          node.declare ??= !1, node.extends ??= [];
          return;
        case "TSMappedType":
          node.optional ??= !1, node.readonly ??= void 0;
          return;
        case "TSModuleDeclaration":
          node.declare ??= !1, node.global ??= node.kind === "global";
          return;
        case "TSTypeParameter":
          node.const ??= !1, node.in ??= !1, node.out ??= !1;
          return;
      }
    }
    chStartsBindingIdentifierAndNotRelationalOperator(ch, pos) {
      if (isIdentifierStart(ch)) {
        if (keywordAndTSRelationalOperator.lastIndex = pos, keywordAndTSRelationalOperator.test(this.input)) {
          let endCh = this.codePointAtPos(keywordAndTSRelationalOperator.lastIndex);
          if (!isIdentifierChar(endCh) && endCh !== 92)
            return !1;
        }
        return !0;
      } else return ch === 92;
    }
    nextTokenIsIdentifierAndNotTSRelationalOperatorOnSameLine() {
      let next = this.nextTokenInLineStart(), nextCh = this.codePointAtPos(next);
      return this.chStartsBindingIdentifierAndNotRelationalOperator(nextCh, next);
    }
    nextTokenIsStringLiteralOnSameLine() {
      let next = this.nextTokenInLineStart(), nextCh = this.codePointAtPos(next);
      return nextCh === 34 || nextCh === 39;
    }
  };
}
function isPossiblyLiteralEnum(expression) {
  if (expression.type !== "MemberExpression") return !1;
  let {
    computed,
    property
  } = expression;
  return computed && property.type !== "StringLiteral" && (property.type !== "TemplateLiteral" || property.expressions.length > 0) ? !1 : isUncomputedMemberExpressionChain(expression.object);
}
function isValidAmbientConstInitializer(expression, estree2) {
  let {
    type
  } = expression;
  if (expression.extra?.parenthesized)
    return !1;
  if (estree2) {
    if (type === "Literal") {
      let {
        value
      } = expression;
      if (typeof value == "string" || typeof value == "boolean")
        return !0;
    }
  } else if (type === "StringLiteral" || type === "BooleanLiteral")
    return !0;
  return !!(isNumber(expression, estree2) || isNegativeNumber(expression, estree2) || type === "TemplateLiteral" && expression.expressions.length === 0 || isPossiblyLiteralEnum(expression));
}
function isNumber(expression, estree2) {
  return estree2 ? expression.type === "Literal" && (typeof expression.value == "number" || "bigint" in expression) : expression.type === "NumericLiteral" || expression.type === "BigIntLiteral";
}
function isNegativeNumber(expression, estree2) {
  if (expression.type === "UnaryExpression") {
    let {
      operator,
      argument
    } = expression;
    if (operator === "-" && isNumber(argument, estree2))
      return !0;
  }
  return !1;
}
function isUncomputedMemberExpressionChain(expression) {
  return expression.type === "Identifier" ? !0 : expression.type !== "MemberExpression" || expression.computed ? !1 : isUncomputedMemberExpressionChain(expression.object);
}
function buildModifiersMap(allowed, disallow = []) {
  let map = /* @__PURE__ */ new Map();
  for (let modifier of allowed)
    map.set(modifier, !0);
  for (let modifier of disallow)
    map.set(modifier, !1);
  return map;
}
var PlaceholderErrorTemplates = {
  ClassNameIsRequired: "A class name is required.",
  UnexpectedSpace: "Unexpected space in placeholder."
}, PlaceholderErrors = ParseErrorEnum`placeholders`(PlaceholderErrorTemplates), placeholders = (superClass) => class extends superClass {
  parsePlaceholder(expectedNode) {
    if (this.match(132)) {
      let node = this.startNode();
      return this.next(), this.assertNoSpace(), node.name = super.parseIdentifier(!0), this.assertNoSpace(), this.expect(132), this.finishPlaceholder(node, expectedNode);
    }
  }
  finishPlaceholder(node, expectedNode) {
    let placeholder = node;
    return (!placeholder.expectedNode || !placeholder.type) && (placeholder = this.finishNode(placeholder, "Placeholder")), placeholder.expectedNode = expectedNode, placeholder;
  }
  getTokenFromCode(code2) {
    code2 === 37 && this.input.charCodeAt(this.state.pos + 1) === 37 ? this.finishOp(132, 2) : super.getTokenFromCode(code2);
  }
  parseExprAtom(refExpressionErrors) {
    return this.parsePlaceholder("Expression") || super.parseExprAtom(refExpressionErrors);
  }
  parseIdentifier(liberal) {
    return this.parsePlaceholder("Identifier") || super.parseIdentifier(liberal);
  }
  checkReservedWord(word, startLoc, checkKeywords, isBinding) {
    word !== void 0 && super.checkReservedWord(word, startLoc, checkKeywords, isBinding);
  }
  cloneIdentifier(node) {
    let cloned = super.cloneIdentifier(node);
    return cloned.type === "Placeholder" && (cloned.expectedNode = node.expectedNode), cloned;
  }
  cloneStringLiteral(node) {
    return node.type === "Placeholder" ? this.cloneIdentifier(node) : super.cloneStringLiteral(node);
  }
  parseBindingAtom() {
    return this.parsePlaceholder("Pattern") || super.parseBindingAtom();
  }
  isValidLVal(type, disallowCallExpression, isParenthesized, binding) {
    return type === "Placeholder" || super.isValidLVal(type, disallowCallExpression, isParenthesized, binding);
  }
  toAssignable(node, isLHS) {
    node && node.type === "Placeholder" && node.expectedNode === "Expression" ? node.expectedNode = "Pattern" : super.toAssignable(node, isLHS);
  }
  chStartsBindingIdentifier(ch, pos) {
    if (super.chStartsBindingIdentifier(ch, pos))
      return !0;
    let next = this.nextTokenStart();
    return this.input.charCodeAt(next) === 37 && this.input.charCodeAt(next + 1) === 37;
  }
  verifyBreakContinue(node, isBreak) {
    node.label?.type !== "Placeholder" && super.verifyBreakContinue(node, isBreak);
  }
  parseExpressionStatement(node, expr, flags) {
    if (expr.type !== "Placeholder" || expr.extra?.parenthesized)
      return super.parseExpressionStatement(node, expr, flags);
    if (this.match(10)) {
      let stmt = node;
      return stmt.label = this.finishPlaceholder(expr, "Identifier"), this.next(), stmt.body = flags & 8 ? super.parseStatementOrSloppyAnnexBFunctionDeclaration(!0) : super.parseStatement(), this.finishNode(stmt, "LabeledStatement");
    }
    this.semicolon();
    let stmtPlaceholder = node;
    return stmtPlaceholder.name = expr.name, this.finishPlaceholder(stmtPlaceholder, "Statement");
  }
  parseBlock(createNewLexicalScope) {
    return this.parsePlaceholder("BlockStatement") || super.parseBlock(createNewLexicalScope);
  }
  parseFunctionId(requireId) {
    return this.parsePlaceholder("Identifier") || super.parseFunctionId(requireId);
  }
  parseClass(node, isStatement, optionalId) {
    let type = isStatement ? "ClassDeclaration" : "ClassExpression";
    this.next();
    let oldStrict = this.state.strict, placeholder = this.parsePlaceholder("Identifier");
    if (this.state.strict = !0, placeholder)
      if (this.match(77) || this.match(132) || this.match(2))
        node.id = placeholder;
      else {
        if (optionalId || !isStatement)
          return node.id = null, node.body = this.finishPlaceholder(placeholder, "ClassBody"), this.state.strict = oldStrict, this.finishNode(node, type);
        throw this.raise(PlaceholderErrors.ClassNameIsRequired, this.state.startLoc);
      }
    else
      this.parseClassId(node, isStatement, optionalId);
    return super.parseClassSuper(node), this.match(132) ? (this.state.strict = oldStrict, node.body = this.parsePlaceholder("ClassBody")) : node.body = super.parseClassBody(!!node.superClass, oldStrict), this.finishNode(node, type);
  }
  parseExport(node, decorators) {
    let placeholder = this.parsePlaceholder("Identifier");
    if (!placeholder) return super.parseExport(node, decorators);
    let node2 = node;
    if (!this.isContextual(95) && !this.match(8))
      return node2.specifiers = [], node2.source = null, node2.declaration = this.finishPlaceholder(placeholder, "Declaration"), this.finishNode(node2, "ExportNamedDeclaration");
    this.expectPlugin("exportDefaultFrom");
    let specifier = this.startNode();
    return specifier.exported = placeholder, node2.specifiers = [this.finishNode(specifier, "ExportDefaultSpecifier")], super.parseExport(node2, decorators);
  }
  isExportDefaultSpecifier() {
    if (this.match(61)) {
      let next = this.nextTokenStart();
      if (this.isUnparsedContextual(next, "from") && this.input.startsWith(tokenLabelName(132), this.hasPlugin("exportDefaultFrom") ? this.nextTokenStartSince(next + 4) : this.nextTokenInLineStartSince(next + 4)))
        return !0;
    }
    return super.isExportDefaultSpecifier();
  }
  maybeParseExportDefaultSpecifier(node, maybeDefaultIdentifier) {
    return node.specifiers?.length ? !0 : super.maybeParseExportDefaultSpecifier(node, maybeDefaultIdentifier);
  }
  checkNamedExport() {
  }
  parseImport(node) {
    let placeholder = this.parsePlaceholder("Identifier");
    if (!placeholder) return super.parseImport(node);
    if (node.specifiers = [], !this.isContextual(95) && !this.match(8))
      return node.source = this.finishPlaceholder(placeholder, "StringLiteral"), this.maybeParseImportAttributes(node), this.semicolon(), this.sawUnambiguousESM = !0, this.finishNode(node, "ImportDeclaration");
    let specifier = this.startNodeAtNode(placeholder);
    return specifier.local = placeholder, node.specifiers.push(this.finishNode(specifier, "ImportDefaultSpecifier")), this.eat(8) && (this.maybeParseStarImportSpecifier(node) || this.parseNamedOrFilteredImportSpecifiers(node)), this.expectContextual(95), super.parseImportSourceAndAttributes(node);
  }
  parseImportSource() {
    return this.parsePlaceholder("StringLiteral") || super.parseImportSource();
  }
  assertNoSpace() {
    this.state.start > this.offsetToSourcePos(this.state.lastTokEndLoc.index) && this.raise(PlaceholderErrors.UnexpectedSpace, this.state.lastTokEndLoc);
  }
}, v8intrinsic = (superClass) => class extends superClass {
  parseV8Intrinsic() {
    if (this.match(50)) {
      let v8IntrinsicStartLoc = this.state.startLoc, node = this.startNode();
      if (this.next(), tokenIsIdentifier(this.state.type)) {
        this.setLoc(this.state.startLoc);
        let name = this.parseIdentifierName(), identifier = this.createIdentifier(node, name);
        if (this.castNodeTo(identifier, "V8IntrinsicIdentifier"), this.match(6))
          return identifier;
      }
      this.unexpected(v8IntrinsicStartLoc);
    }
  }
  parseExprAtom(refExpressionErrors) {
    return this.parseV8Intrinsic() || super.parseExprAtom(refExpressionErrors);
  }
}, PIPELINE_PROPOSALS = ["fsharp", "hack"], TOPIC_TOKENS = ["^^", "@@", "^", "%", "#"];
function validatePlugins(pluginsMap) {
  if (pluginsMap.has("decorators") && pluginsMap.has("decorators-legacy"))
    throw new Error("Cannot use the decorators and decorators-legacy plugin together");
  if (pluginsMap.has("flow") && pluginsMap.has("typescript"))
    throw new Error("Cannot combine flow and typescript plugins.");
  if (pluginsMap.has("placeholders") && pluginsMap.has("v8intrinsic"))
    throw new Error("Cannot combine placeholders and v8intrinsic plugins.");
  if (pluginsMap.has("pipelineOperator")) {
    let proposal = pluginsMap.get("pipelineOperator").proposal;
    if (!PIPELINE_PROPOSALS.includes(proposal)) {
      let proposalList = PIPELINE_PROPOSALS.map((p) => `"${p}"`).join(", ");
      throw new Error(`"pipelineOperator" requires "proposal" option whose value must be one of: ${proposalList}.`);
    }
    if (proposal === "hack") {
      if (pluginsMap.has("placeholders"))
        throw new Error("Cannot combine placeholders plugin and Hack-style pipes.");
      if (pluginsMap.has("v8intrinsic"))
        throw new Error("Cannot combine v8intrinsic plugin and Hack-style pipes.");
      let topicToken = pluginsMap.get("pipelineOperator").topicToken;
      if (!TOPIC_TOKENS.includes(topicToken)) {
        let tokenList = TOPIC_TOKENS.map((t) => `"${t}"`).join(", ");
        throw new Error(`"pipelineOperator" in "proposal": "hack" mode also requires a "topicToken" option whose value must be one of: ${tokenList}.`);
      }
    }
  }
  if (pluginsMap.has("moduleAttributes"))
    throw new Error("`moduleAttributes` has been removed in Babel 8, please migrate to import attributes instead.");
  if (pluginsMap.has("importAssertions"))
    throw new Error("`importAssertions` has been removed in Babel 8, please use import attributes instead.");
  if (pluginsMap.has("deprecatedImportAssert") ? console.warn("`deprecatedImportAssert` has been removed in Babel 8, please use import attributes instead.") : pluginsMap.has("importAttributes") && pluginsMap.get("importAttributes").deprecatedAssertSyntax && console.warn("The 'importAttributes' plugin has been removed in Babel 8. Please migrate any usage of `assert`-style attributes to `with`."), pluginsMap.has("recordAndTuple"))
    throw new Error("The 'recordAndTuple' plugin has been removed in Babel 8. Please remove it from your configuration.");
  if (pluginsMap.has("asyncDoExpressions") && !pluginsMap.has("doExpressions")) {
    let error = new Error("'asyncDoExpressions' requires 'doExpressions', please add 'doExpressions' to parser plugins.");
    throw error.missingPlugins = "doExpressions", error;
  }
  if (pluginsMap.has("optionalChainingAssign") && pluginsMap.get("optionalChainingAssign").version !== "2023-07")
    throw new Error("The 'optionalChainingAssign' plugin requires a 'version' option, representing the last proposal update. Currently, the only supported value is '2023-07'.");
  if (pluginsMap.has("discardBinding") && pluginsMap.get("discardBinding").syntaxType !== "void")
    throw new Error("The 'discardBinding' plugin requires a 'syntaxType' option. Currently the only supported value is 'void'.");
  if (pluginsMap.has("decimal"))
    throw new Error("The 'decimal' plugin has been removed in Babel 8. Please remove it from your configuration.");
  if (pluginsMap.has("importReflection"))
    throw new Error("The 'importReflection' plugin has been removed in Babel 8. Use 'sourcePhaseImports' instead, and replace 'import module' with 'import source' in your code.");
  if (pluginsMap.has("deferredReexports") && !pluginsMap.has("deferredImportEvaluation"))
    throw new Error("The 'deferredReexports' plugin requires 'deferredImportEvaluation'.");
}
var mixinPlugins = {
  estree,
  jsx,
  flow,
  typescript,
  v8intrinsic,
  placeholders
}, mixinPluginNames = Object.keys(mixinPlugins), Parser = class extends StatementParser {
  constructor(options, input, pluginsMap) {
    let normalizedOptions = getOptions(options);
    super(normalizedOptions, input), this.options = normalizedOptions, this.initializeScopes(), this.plugins = pluginsMap, this.filename = normalizedOptions.sourceFilename, this.startIndex = normalizedOptions.startIndex;
    let optionFlags = 0;
    normalizedOptions.allowAwaitOutsideFunction && (optionFlags |= 1), normalizedOptions.allowReturnOutsideFunction && (optionFlags |= 2), normalizedOptions.allowImportExportEverywhere && (optionFlags |= 8), normalizedOptions.allowSuperOutsideMethod && (optionFlags |= 16), normalizedOptions.allowUndeclaredExports && (optionFlags |= 64), normalizedOptions.allowNewTargetOutsideFunction && (optionFlags |= 4), normalizedOptions.allowYieldOutsideFunction && (optionFlags |= 32), normalizedOptions.ranges && (optionFlags |= 128), normalizedOptions.locations === !0 && (optionFlags |= 256), normalizedOptions.tokens && (optionFlags |= 512), normalizedOptions.createImportExpressions && (optionFlags |= 1024), normalizedOptions.createParenthesizedExpressions && (optionFlags |= 2048), normalizedOptions.errorRecovery && (optionFlags |= 4096), normalizedOptions.attachComment && (optionFlags |= 8192), normalizedOptions.annexB && (optionFlags |= 16384), this.optionFlags = optionFlags;
  }
  getScopeHandler() {
    return ScopeHandler;
  }
  parse() {
    this.enterInitialScopes();
    let file = this.startNode(), program = this.startNode();
    this.nextToken(), file.errors = [];
    let result = this.parseTopLevel(file, program);
    return result.errors = this.state.errors, result.comments.length = this.state.commentsLen, result;
  }
};
function parse(input, options) {
  if (options?.sourceType === "unambiguous") {
    options = {
      ...options
    };
    try {
      options.sourceType = "module";
      let parser = getParser(options, input), ast = parser.parse();
      if (parser.sawUnambiguousESM)
        return ast;
      if (parser.ambiguousScriptDifferentAst)
        try {
          return options.sourceType = "script", getParser(options, input).parse();
        } catch {
        }
      else
        ast.program.sourceType = "script";
      return ast;
    } catch (moduleError) {
      try {
        return options.sourceType = "script", getParser(options, input).parse();
      } catch {
      }
      throw moduleError;
    }
  } else
    return getParser(options, input).parse();
}
function generateExportedTokenTypes(internalTokenTypes) {
  let tokenTypes2 = {};
  for (let typeName of Object.keys(internalTokenTypes))
    tokenTypes2[typeName] = getExportedToken(internalTokenTypes[typeName]);
  return tokenTypes2;
}
var tokTypes = generateExportedTokenTypes(tt);
function getParser(options, input) {
  let cls = Parser, pluginsMap = /* @__PURE__ */ new Map();
  if (options?.plugins) {
    for (let plugin of options.plugins) {
      let name, opts;
      typeof plugin == "string" ? name = plugin : [name, opts] = plugin, pluginsMap.has(name) || pluginsMap.set(name, opts || {});
    }
    validatePlugins(pluginsMap), cls = getParserClass(pluginsMap);
  }
  return new cls(options, input, pluginsMap);
}
var parserClassCache = /* @__PURE__ */ new Map();
function getParserClass(pluginsMap) {
  let pluginList = [];
  for (let name of mixinPluginNames)
    pluginsMap.has(name) && pluginList.push(name);
  let key = pluginList.join("|"), cls = parserClassCache.get(key);
  if (!cls) {
    cls = Parser;
    for (let plugin of pluginList)
      cls = mixinPlugins[plugin](cls);
    parserClassCache.set(key, cls);
  }
  return cls;
}

// src/engine/ast/parse.ts
function parseModule(path, source) {
  let ts = /\.[mc]?tsx?$/.test(path), jsx2 = !/\.[mc]?ts$/.test(path), plugins = ["decorators-legacy"];
  ts ? plugins.push("typescript") : plugins.push("flow"), jsx2 && plugins.push("jsx");
  try {
    return parse(source, {
      sourceType: "unambiguous",
      allowReturnOutsideFunction: !0,
      allowAwaitOutsideFunction: !0,
      allowUndeclaredExports: !0,
      errorRecovery: !0,
      plugins
    });
  } catch {
    return null;
  }
}
var SKIP = /* @__PURE__ */ new Set(["loc", "start", "end", "range", "extra", "leadingComments", "trailingComments", "innerComments", "tokens", "errors", "comments"]);
function childrenOf(node) {
  let out = [];
  for (let key of Object.keys(node)) {
    if (SKIP.has(key)) continue;
    let v = node[key];
    if (Array.isArray(v))
      for (let c of v) c && typeof c.type == "string" && out.push(c);
    else v && typeof v.type == "string" && out.push(v);
  }
  return out;
}
function walk(root, visit) {
  let stack = [], go = (n) => {
    if (visit(n, stack) !== !1) {
      stack.push(n);
      for (let c of childrenOf(n)) go(c);
      stack.pop();
    }
  };
  go(root);
}
var isFunction = (n) => !!n && (n.type === "FunctionDeclaration" || n.type === "FunctionExpression" || n.type === "ArrowFunctionExpression" || n.type === "ObjectMethod" || n.type === "ClassMethod" || n.type === "ClassPrivateMethod"), isLoop2 = (n) => n.type === "ForStatement" || n.type === "ForInStatement" || n.type === "ForOfStatement" || n.type === "WhileStatement" || n.type === "DoWhileStatement", lineOf = (n) => n.loc?.start.line ?? 1;
function unwrap(n) {
  let cur = n ?? null;
  for (; cur && (cur.type === "AwaitExpression" || cur.type === "TSAsExpression" || cur.type === "TSSatisfiesExpression" || cur.type === "TSNonNullExpression" || cur.type === "TypeCastExpression" || cur.type === "ParenthesizedExpression" || cur.type === "ChainExpression"); )
    cur = cur.argument ?? cur.expression;
  return cur;
}
function dotted(node) {
  let n = unwrap(node);
  if (!n) return "";
  if (n.type === "Identifier") return n.name;
  if (n.type === "ThisExpression") return "this";
  if (n.type === "Super") return "super";
  if (n.type === "MemberExpression" || n.type === "OptionalMemberExpression") {
    let obj = dotted(n.object), prop = n.computed ? n.property.type === "StringLiteral" ? n.property.value : "" : n.property.name ?? n.property.id?.name ?? "";
    return obj && prop ? `${obj}.${prop}` : prop ? `?.${prop}` : "";
  }
  if (n.type === "CallExpression" || n.type === "OptionalCallExpression" || n.type === "NewExpression") {
    let callee = dotted(n.callee);
    return callee ? `${callee}()` : "";
  }
  return "";
}
var isCall = (n) => n?.type === "CallExpression" || n?.type === "OptionalCallExpression", lastPart = (name) => name.slice(name.lastIndexOf(".") + 1);
function functionName(fn, parent) {
  return fn.id?.name ? fn.id.name : fn.key?.name ? fn.key.name : parent?.type === "VariableDeclarator" && parent.id.type === "Identifier" ? parent.id.name : parent?.type === "AssignmentExpression" ? lastPart(dotted(parent.left)) || "anonymous" : (parent?.type === "ObjectProperty" || parent?.type === "ClassProperty") && parent.key?.name ? parent.key.name : "anonymous";
}
function complexityOf(fn) {
  let score = 1;
  return walk(fn, (n) => {
    if (n !== fn && isFunction(n)) return !1;
    (isLoop2(n) || n.type === "IfStatement" || n.type === "ConditionalExpression" || n.type === "CatchClause" || n.type === "SwitchCase" && n.test || n.type === "LogicalExpression") && score++;
  }), score;
}

// src/engine/ast/taint.ts
var REQUEST_ROOT = /^(req|request|ctx\.request|ctx\.req|c\.req|context\.request|this\.req|this\.request)$/, REQUEST_PROPS = /* @__PURE__ */ new Set(["body", "query", "params", "headers", "cookies", "rawBody"]), UPLOAD_NAME = /^(req|request)\.files?\.(\w+\.)*(originalname|filename|name)$/, MAY_HOLD_REQUEST = /\b(req|request|ctx|event|searchParams|formData|headers|cookies|query|body|params)\b/, REQUEST_CALLS = /* @__PURE__ */ new Set(["json", "text", "formData", "param", "query", "header", "get"]), SANITIZERS = /^(Number|parseInt|parseFloat|Boolean|BigInt|encodeURIComponent|encodeURI|basename|toFixed|escape\w*|sanitize\w*|quote|shellQuote|validate\w*|parse|safeParse|parseAsync|safeParseAsync|toString\(\))$/, PASS_THROUGH = /* @__PURE__ */ new Set(["String", "join", "resolve", "normalize", "decodeURIComponent", "decodeURI", "from", "format", "concat", "stringify", "assign", "URL"]), NEUTRAL_METHODS = /* @__PURE__ */ new Set(["length", "includes", "startsWith", "endsWith", "indexOf", "test", "has", "charCodeAt", "localeCompare"]), SQL_WORDS = /\b(select\s|insert\s+into|update\s+\S+\s+set|delete\s+from|where\s|order\s+by|drop\s+table)/i, SQL_METHODS = /* @__PURE__ */ new Set(["query", "execute", "raw", "run", "all", "get", "each", "exec", "prepare", "unsafe", "$queryRawUnsafe", "$executeRawUnsafe", "any", "one", "none", "many", "oneOrNone"]), SHELL_CALLS = /* @__PURE__ */ new Set(["exec", "execSync"]), SPAWN_CALLS = /* @__PURE__ */ new Set(["spawn", "spawnSync", "execFile", "execFileSync", "fork"]), FS_CALLS = /^(readFile|readFileSync|writeFile|writeFileSync|createReadStream|createWriteStream|unlink|unlinkSync|rm|rmSync|readdir|readdirSync|appendFile|appendFileSync|open|openSync|copyFile|copyFileSync|rename|renameSync)$/, HTTP_CALLS = /^(fetch|axios|got|needle|superagent)$|^(axios|got|http|https|superagent|needle|request|undici)\.(get|post|put|patch|delete|head|request|stream|fetch)$/;
function analyzeTaint(file, ast, lines) {
  if (!lines.some((l) => MAY_HOLD_REQUEST.test(l))) return [];
  let findings = [], reported = /* @__PURE__ */ new Set(), summaries = /* @__PURE__ */ new Map(), text = (line) => (lines[line - 1] ?? "").trim(), shellNames = /* @__PURE__ */ new Set(), shellObjects = /* @__PURE__ */ new Set(), fsNames = /* @__PURE__ */ new Set(), fsObjects = /* @__PURE__ */ new Set(["fs", "fsp", "fsPromises", "fs.promises"]), inits = /* @__PURE__ */ new Map();
  walk(ast, (n) => {
    if (n.type === "ImportDeclaration") {
      let from = n.source.value.replace(/^node:/, "");
      for (let s of n.specifiers) {
        let named2 = s.type === "ImportSpecifier";
        from === "child_process" && (named2 ? shellNames : shellObjects).add(s.local.name), /^fs(\/promises)?$|^fs-extra$/.test(from) && (named2 ? fsNames : fsObjects).add(s.local.name);
      }
    }
    if (n.type === "VariableDeclarator" && n.init) {
      n.id.type === "Identifier" && inits.set(n.id.name, n.init);
      let init = unwrap(n.init), base = init.type === "MemberExpression" ? unwrap(init.object) : init;
      if (isCall(base) && dotted(base.callee) === "require" && base.arguments[0]?.type === "StringLiteral") {
        let from = base.arguments[0].value.replace(/^node:/, ""), [names, objects] = from === "child_process" ? [shellNames, shellObjects] : /^fs(\/promises)?$|^fs-extra$/.test(from) ? [fsNames, fsObjects] : [null, null];
        if (names && n.id.type === "ObjectPattern") for (let p of n.id.properties) p.value?.name && names.add(p.value.name);
        names && n.id.type === "Identifier" && (init === base ? objects : names).add(n.id.name);
      }
      isCall(init) && lastPart(dotted(init.callee)) === "promisify" && shellNames.has(dotted(init.arguments[0])) && n.id.type === "Identifier" && shellNames.add(n.id.name);
    }
  });
  let literalText = (node, depth = 0) => {
    let n = unwrap(node);
    return !n || depth > 4 ? "" : n.type === "StringLiteral" ? n.value : n.type === "TemplateLiteral" ? n.quasis.map((q) => q.value.cooked ?? "").join(" ? ") : n.type === "BinaryExpression" ? `${literalText(n.left, depth + 1)} ${literalText(n.right, depth + 1)}` : n.type === "Identifier" ? literalText(inits.get(n.name) ?? null, depth + 1) : "";
  }, sourceOf = (node) => {
    let n = unwrap(node), src = (what) => ({ origin: "source", trace: [{ line: lineOf(n), note: `${what} comes from the request` }] });
    if (n.type === "MemberExpression" || n.type === "OptionalMemberExpression") {
      let name = dotted(n), m = /^(.*)\.(\w+)$/.exec(name);
      if (m && REQUEST_ROOT.test(m[1]) && REQUEST_PROPS.has(m[2]) || m && /^ctx$/.test(m[1]) && /^(query|params)$/.test(m[2]) || UPLOAD_NAME.test(name) || /^event\.(body|queryStringParameters|pathParameters)$/.test(name)) return src(name);
    }
    if (isCall(n)) {
      let name = dotted(n.callee), m = /^(.*)\.(\w+)$/.exec(name);
      if (m && REQUEST_ROOT.test(m[1]) && REQUEST_CALLS.has(m[2])) return src(`${name}()`);
      if (/(^|\.)searchParams\.(get|getAll)$/.test(name) || /^(formData|headers\(\)|cookies\(\))\.get$/.test(name)) return src(`${name}()`);
    }
    return null;
  }, taintOf = (node, env) => {
    let n = unwrap(node);
    if (!n) return null;
    let direct = sourceOf(n);
    if (direct) return direct;
    let first = (nodes) => {
      let param = null;
      for (let c of nodes) {
        let t = taintOf(c, env);
        if (t?.origin === "source") return t;
        param ??= t;
      }
      return param;
    };
    switch (n.type) {
      case "Identifier":
        return env.get(n.name) ?? null;
      case "MemberExpression":
      case "OptionalMemberExpression":
        return !n.computed && NEUTRAL_METHODS.has(n.property.name) ? null : taintOf(n.object, env);
      case "TemplateLiteral":
        return first(n.expressions);
      case "BinaryExpression":
        return n.operator === "+" ? first([n.left, n.right]) : null;
      case "LogicalExpression":
        return first([n.left, n.right]);
      case "ConditionalExpression":
        return first([n.consequent, n.alternate]);
      case "ArrayExpression":
        return first(n.elements);
      case "ObjectExpression":
        return first(n.properties.map((p) => p.type === "SpreadElement" ? p.argument : p.value ?? null));
      case "SpreadElement":
        return taintOf(n.argument, env);
      case "AssignmentExpression":
        return taintOf(n.right, env);
      case "NewExpression":
      case "CallExpression":
      case "OptionalCallExpression": {
        let name = dotted(n.callee), method = lastPart(name) || (n.callee.property?.name ?? "");
        if (name === "JSON.parse") return taintOf(n.arguments[0], env);
        if (SANITIZERS.test(method) || NEUTRAL_METHODS.has(method)) return null;
        if (PASS_THROUGH.has(method)) {
          let viaArgs = first(n.arguments);
          if (viaArgs) return viaArgs;
        }
        let callee = unwrap(n.callee);
        return callee.type === "MemberExpression" || callee.type === "OptionalMemberExpression" ? taintOf(callee.object, env) : null;
      }
      default:
        return null;
    }
  }, bind = (pattern, taint, env, line, note) => {
    if (pattern)
      if (pattern.type === "Identifier") {
        if (!taint) return void env.delete(pattern.name);
        let step = { line, note: note ?? `stored in ${pattern.name}` }, seen = taint.trace.some((s) => s.line === step.line && s.note === step.note);
        env.set(pattern.name, { origin: taint.origin, trace: seen ? taint.trace : [...taint.trace, step] });
      } else if (pattern.type === "ObjectPattern")
        for (let p of pattern.properties) bind(p.type === "RestElement" ? p.argument : p.value, taint, env, line, note);
      else if (pattern.type === "ArrayPattern") for (let e of pattern.elements) bind(e, taint, env, line, note);
      else pattern.type === "AssignmentPattern" ? bind(pattern.left, taint, env, line, note) : pattern.type === "RestElement" ? bind(pattern.argument, taint, env, line, note) : pattern.type === "TSParameterProperty" && bind(pattern.parameter, taint, env, line, note);
  }, MESSAGES = {
    "js.sql-injection": () => "Request data is built into the SQL text, so a caller can change the query itself.",
    "js.command-injection": () => "Request data reaches a shell command, so a caller can run their own commands on the server.",
    "js.path-traversal": () => "Request data decides which file is opened. A value such as ../../etc/passwd reaches files outside the intended folder.",
    "js.ssrf": () => "Request data decides which URL the server calls, so a caller can reach internal services through it.",
    "js.reflected-xss": () => "Request data is written into HTML without escaping, so a crafted link runs script in the visitor's browser.",
    "js.open-redirect": () => "Request data decides where the visitor is sent, which makes this domain usable for phishing links.",
    "js.code-injection": () => "Request data is executed as code."
  }, sinkOf = (call) => {
    let name = dotted(call.callee), method = lastPart(name) || (call.callee.property?.name ?? ""), args = call.arguments;
    if (!args.length) return null;
    let object = name.includes(".") ? name.slice(0, name.lastIndexOf(".")) : "";
    if (name === "eval" || name === "Function" || /^vm\.(runIn\w+|compileFunction)$/.test(name)) return { ruleId: "js.code-injection", args: [args[args.length - 1], args[0]] };
    let shell = object ? shellObjects.has(object) : shellNames.has(method);
    if (shell && SHELL_CALLS.has(method)) return { ruleId: "js.command-injection", args: [args[0]] };
    if (shellNames.has(name) && !SPAWN_CALLS.has(name)) return { ruleId: "js.command-injection", args: [args[0]] };
    if (shell && SPAWN_CALLS.has(method))
      return { ruleId: "js.command-injection", args: args.find((a) => a.type === "ObjectExpression")?.properties.some((p) => p.key?.name === "shell" && p.value?.value !== !1) ? args : [args[0]] };
    if (object && SQL_METHODS.has(method) && (/Unsafe$|^unsafe$/.test(method) || SQL_WORDS.test(literalText(args[0])))) return { ruleId: "js.sql-injection", args: [args[0]] };
    if (FS_CALLS.test(method) && (object ? fsObjects.has(object) || /(^|\.)fs(p|Promises)?(\.promises)?$/.test(object) : fsNames.has(method))) return { ruleId: "js.path-traversal", args: [args[0]] };
    if (/^(res|reply|response)$/.test(object) && (method === "sendFile" || method === "download"))
      return args.some((a) => a.type === "ObjectExpression" && a.properties.some((p) => p.key?.name === "root")) ? null : { ruleId: "js.path-traversal", args: [args[0]] };
    if (HTTP_CALLS.test(name)) {
      let first = unwrap(args[0]);
      if (first.type === "ObjectExpression") {
        let url = first.properties.find((p) => /^(url|baseURL|host|hostname)$/.test(p.key?.name ?? ""));
        return url ? { ruleId: "js.ssrf", args: [url.value] } : null;
      }
      return /^https?:\/\/[^/?#\s]+[/?#]/.test(literalText(first)) || first.type === "TemplateLiteral" && first.quasis[0].value.cooked === "" && taintOf(first.expressions[0], /* @__PURE__ */ new Map()) === null && first.expressions[0].type === "Identifier" && /^[A-Z][A-Z0-9_]+$/.test(first.expressions[0].name) ? null : { ruleId: "js.ssrf", args: [first] };
    }
    if (/(^|\.)redirect$/.test(name) && (/^(res|reply|response|ctx|NextResponse|Response)$/.test(object) || object === "")) {
      let target = args[args.length - 1].type === "NumericLiteral" ? args[0] : args.length > 1 && args[0].type === "NumericLiteral" ? args[1] : args[0];
      return /^\/[^/\\]/.test(literalText(target)) || /^https?:\/\/[^/?#\s]+[/?#]/.test(literalText(target)) ? null : { ruleId: "js.open-redirect", args: [target] };
    }
    return /^(res|reply|response)(\.status\(\)|\.type\(\)|\.set\(\))*$/.test(object) && /^(send|write|end)$/.test(method) && /<\w+[^>]*>/.test(literalText(args[0])) ? { ruleId: "js.reflected-xss", args: [args[0]] } : null;
  }, report = (ruleId, line, trace) => {
    let key = `${ruleId}:${line}`;
    reported.has(key) || (reported.add(key), findings.push({ ruleId, file, line, message: MESSAGES[ruleId](text(line)), evidence: text(line), trace }));
  }, hit = (ruleId, line, taint, scope, note) => {
    let trace = [...taint.trace, { line, note }];
    taint.origin === "source" ? scope.summary || report(ruleId, line, trace) : scope.summary?.push({ param: taint.origin, ruleId, line, trace });
  }, SINK_NOTE = {
    "js.sql-injection": "used as SQL text",
    "js.command-injection": "passed to the shell",
    "js.path-traversal": "used as a file path",
    "js.ssrf": "used as the request URL",
    "js.reflected-xss": "written into HTML",
    "js.open-redirect": "used as the redirect target",
    "js.code-injection": "executed as code"
  }, checkCall = (call, scope) => {
    let line = lineOf(call), sink = call.type === "NewExpression" && dotted(call.callee) !== "Function" ? null : sinkOf(call);
    if (sink)
      for (let arg of sink.args) {
        let t = taintOf(arg, scope.env);
        if (t) {
          hit(sink.ruleId, line, t, scope, SINK_NOTE[sink.ruleId]);
          break;
        }
      }
    let name = dotted(call.callee), summary = summaries.get(name.replace(/^this\./, ""));
    if (summary)
      for (let s of summary) {
        let arg = call.arguments[s.param], t = arg && taintOf(arg, scope.env);
        if (!t) continue;
        let into = { line, note: `passed to ${name}()` };
        t.origin === "source" ? scope.summary || report(s.ruleId, s.line, [...t.trace, into, ...s.trace]) : scope.summary && scope.summary.length < 20 && scope.summary.push({ ...s, param: t.origin, trace: [...t.trace, into, ...s.trace] });
      }
  }, guarded = (test) => {
    let names = [];
    return walk(test, (n) => {
      if (!isCall(n)) return;
      let callee = unwrap(n.callee), method = callee.property?.name;
      /^(test|includes|has|hasOwn|hasOwnProperty)$/.test(method ?? "") && n.arguments.length ? names.push(dotted(n.arguments[n.arguments.length - 1])) : /^(startsWith|match)$/.test(method ?? "") ? names.push(dotted(callee.object)) : /^(is|assert|validate)[A-Z]/.test(lastPart(dotted(callee))) && n.arguments.length && names.push(dotted(n.arguments[0]));
    }), names.filter(Boolean);
  }, exits = (n) => n ? n.type === "ReturnStatement" || n.type === "ThrowStatement" || n.type === "ContinueStatement" ? !0 : n.type === "BlockStatement" ? n.body.some(exits) : !1 : !1, run = (node, scope) => {
    if (node) {
      if (isFunction(node)) {
        let inner = { env: new Map(scope.env), summary: scope.summary };
        node.params.forEach((p) => bindParam(p, inner.env)), run(node.body, inner);
        return;
      }
      switch (node.type) {
        case "VariableDeclarator":
          run(node.init, scope), bind(node.id, taintOf(node.init, scope.env), scope.env, lineOf(node));
          return;
        case "AssignmentExpression": {
          run(node.right, scope);
          let t = taintOf(node.right, scope.env);
          node.operator === "=" ? node.left.type === "Identifier" && bind(node.left, t, scope.env, lineOf(node)) : t && node.left.type === "Identifier" && bind(node.left, t, scope.env, lineOf(node), `appended to ${node.left.name}`);
          return;
        }
        case "ForOfStatement": {
          run(node.right, scope);
          let t = taintOf(node.right, scope.env);
          node.left.type === "VariableDeclaration" && bind(node.left.declarations[0].id, t, scope.env, lineOf(node)), run(node.body, scope);
          return;
        }
        case "IfStatement": {
          run(node.test, scope);
          let names = guarded(node.test), before = names.map((n) => [n, scope.env.get(n)]), negative = exits(node.consequent);
          if (negative || names.forEach((n) => scope.env.delete(n)), run(node.consequent, scope), !negative) for (let [n, t] of before) t && scope.env.set(n, t);
          run(node.alternate, scope), negative && names.forEach((n) => scope.env.delete(n));
          return;
        }
        case "CallExpression":
        case "OptionalCallExpression":
        case "NewExpression":
          for (let c of childrenOf(node)) run(c, scope);
          checkCall(node, scope);
          return;
        default:
          for (let c of childrenOf(node)) run(c, scope);
      }
    }
  }, bindParam = (p, env) => {
    let names = [];
    if (walk(p, (n) => {
      if (n.type === "Identifier" && names.push(n.name), /^TS|Type/.test(n.type)) return !1;
    }), names.forEach((n) => env.delete(n)), p.type === "ObjectPattern")
      for (let prop of p.properties) {
        let key = prop.key?.name;
        p.properties.every((q) => REQUEST_PROPS.has(q.key?.name) || ["user", "session", "method", "path", "ip"].includes(q.key?.name)) && (key === "query" || key === "body" || key === "params") && bind(prop.value, { origin: "source", trace: [{ line: lineOf(prop), note: `${key} comes from the request` }] }, env, lineOf(prop), `${key} comes from the request`);
      }
  }, named = [];
  walk(ast, (n, up) => {
    if (isFunction(n)) {
      let name = functionName(n, up[up.length - 1]);
      name !== "anonymous" && named.push({ name, fn: n });
    }
  });
  for (let round = 0; round < 2; round++)
    for (let { name, fn } of named) {
      let env = /* @__PURE__ */ new Map();
      fn.params.forEach((p, i) => {
        let target = p.type === "AssignmentPattern" ? p.left : p, label = target.type === "Identifier" ? target.name : "argument";
        REQUEST_ROOT.test(label) || bind(target, { origin: i, trace: [] }, env, lineOf(fn), `received as ${label}`);
      });
      let summary = [];
      run(fn.body, { env, summary });
      let unique = new Map(summary.map((s) => [`${s.param}:${s.ruleId}:${s.line}`, s]));
      unique.size && summaries.set(name, [...unique.values()]);
    }
  return run(ast.program, { env: /* @__PURE__ */ new Map() }), findings;
}

// src/engine/rules/javascript.ts
var SECRET_NAME = /(token|secret|password|passwd|otp|nonce|salt|session_?id|api_?key|csrf|reset_?code|verification_?code)/i, PASSWORD_NAME = /(password|passwd|signature|hmac|token|secret)/i, REMOTE_METHOD = /^(query|execute|findOne|findById|findUnique|findFirst|findMany|find|findAll|save|create|insert|insertOne|update|updateOne|upsert|delete|deleteOne|get|post|put|patch|request|send|fetch|count|aggregate)$/, REMOTE_OBJECT = /(^|\.)(db|pool|client|conn|connection|prisma|knex|sequelize|mongoose|repo|repository|model|axios|got|api|supabase|redis|tx|trx|http)(\.|$|\(\))|(^|\.)[A-Z]\w*$|Repository|Service|Client/, SYNC_IO = /^(readFileSync|writeFileSync|appendFileSync|readdirSync|statSync|existsSync|copyFileSync|execSync|spawnSync|execFileSync|pbkdf2Sync|scryptSync|gzipSync|gunzipSync)$/, COMPLEXITY_LIMIT = 15, NESTING_LIMIT = 5, contains = (root, test) => {
  let found = !1;
  return walk(root, (n) => {
    if (found) return !1;
    test(n) && (found = !0);
  }), found;
}, canReject = (fn) => {
  let exposed = !1;
  return walk(fn.body, (n, up) => {
    if (n !== fn.body && isFunction(n)) return !1;
    n.type === "AwaitExpression" && !up.some((a, i) => a.type === "TryStatement" && a.handler && a.block === (up[i + 1] ?? n)) && (exposed = !0);
  }), exposed;
}, isRequestHandler = (fn) => {
  let [a, b] = fn.params.map((p) => p.type === "Identifier" ? p.name : "");
  return /^(req|request|_req)$/.test(a ?? "") && /^(res|response|reply)$/.test(b ?? "") || /^(ctx|c)$/.test(a ?? "") && /^(next)$/.test(b ?? "");
};
function hasNestedQuantifier(pattern) {
  let src = pattern.replace(/\\\\/g, "").replace(/\[(?:\\.|[^\]\\])*\]/g, "C");
  for (let m of src.matchAll(/\((?:\?:|\?<\w+>)?((?:\\.|[^()\\])*)\)(?:[*+]|\{\d+,\})/g)) {
    let body = m[1];
    if (/\|/.test(body)) continue;
    let atoms = [...body.matchAll(/(\\.|[^\\*+?{}])([*+]|\{\d+,\}|\?)?/g)].map((a) => ({ atom: a[1], q: a[2] ?? "" })), required = atoms.filter((a) => !/[*?]/.test(a.q)), unbounded = atoms.filter((a) => /[*+]|,\}/.test(a.q));
    if (unbounded.length && required.every((a) => a === unbounded[0])) return !0;
  }
  return !1;
}
function analyzeJs(file, source) {
  let ast = parseModule(file, source);
  if (!ast) return null;
  let lines = source.split(`
`), findings = [], functions = [], imports = [], text = (n) => (lines[n - 1] ?? "").trim(), add = (ruleId, node, message, extra = {}) => findings.push({ ruleId, file, line: lineOf(node), message, evidence: text(lineOf(node)), ...extra }), asyncFns = /* @__PURE__ */ new Set();
  walk(ast, (n, up) => {
    isFunction(n) && n.async && !n.generator && canReject(n) && asyncFns.add(functionName(n, up[up.length - 1]));
  }), asyncFns.delete("anonymous");
  let isFixed = (n) => n?.type === "StringLiteral" || n?.type === "TemplateLiteral" && !n.expressions.length, fixed = /* @__PURE__ */ new Set();
  for (let s of ast.program.body) {
    let d = s.type === "ExportNamedDeclaration" ? s.declaration : s;
    if (d?.type === "VariableDeclaration" && d.kind === "const") for (let v of d.declarations) v.id.type === "Identifier" && isFixed(v.init) && fixed.add(v.id.name);
  }
  walk(ast.program, (n, up) => {
    let parent = up[up.length - 1];
    switch (n.type) {
      case "ImportDeclaration":
      case "ExportAllDeclaration":
      case "ExportNamedDeclaration":
        n.source && imports.push(n.source.value);
        break;
      case "ImportExpression":
        n.source?.type === "StringLiteral" && imports.push(n.source.value);
        break;
      case "DebuggerStatement":
        add("code.debug-left", n, "A debugger statement stops execution whenever developer tools are open.");
        break;
      case "IfStatement":
      case "WhileStatement": {
        let t = unwrap(n.test), parenthesised = n.test.extra?.parenthesized;
        t.type === "AssignmentExpression" && t.operator === "=" && !parenthesised && n.type === "IfStatement" && add("js.assign-in-condition", n, `This assigns to ${dotted(t.left) || "the left side"} instead of comparing it, so the branch depends on the assigned value.`);
        break;
      }
      case "BinaryExpression":
        if (/^([!=]==?|[<>]=?)$/.test(n.operator)) {
          let l = dotted(n.left);
          if (l && !l.startsWith("?.") && !l.includes("()") && l === dotted(n.right) && n.operator !== "!==" && n.operator !== "!=" && add("js.self-compare", n, `Both sides are ${l}, so the result is always the same.`), /^[!=]==?$/.test(n.operator)) {
            let names = [n.left, n.right].map((s) => lastPart(dotted(s))), literal = [n.left, n.right].some((s) => /Literal$/.test(s.type) || s.type === "UnaryExpression" || dotted(s) === "undefined"), constant = names.some((x) => x && /^[A-Z][A-Z0-9_]*$/.test(x));
            !literal && !constant && names.every(Boolean) && names.some((x) => /^(signature|hmac|digest|expected_?signature|computed_?(signature|hmac|hash))$/i.test(x)) && add("js.timing-compare", n, `${names[0]} and ${names[1]} are compared one character at a time, and the time taken reveals how much matched.`);
          }
        }
        break;
      case "CatchClause":
        n.body.body.length === 0 && !(n.body.innerComments?.length > 0) && add("js.empty-catch", n, "This catch block is empty, so the failure disappears without a log line.");
        break;
      case "RegExpLiteral":
        hasNestedQuantifier(n.pattern) && add("js.regex-backtracking", n, "A repeated group holds another repetition, so a near-match takes exponential time to reject.");
        break;
      case "BlockStatement":
      case "Program": {
        let at = n.body.findIndex((s) => s.type === "ReturnStatement" || s.type === "ThrowStatement"), dead = at >= 0 ? n.body.slice(at + 1).find((s) => s.type !== "FunctionDeclaration" && s.type !== "EmptyStatement" && s.type !== "BreakStatement" && !/^TS|^Export|ClassDeclaration/.test(s.type) && !(s.type === "VariableDeclaration" && s.kind === "var")) : null;
        dead && add("js.unreachable", dead, `Nothing runs this line: the block already left at line ${lineOf(n.body[at])}.`);
        break;
      }
      case "JSXAttribute":
        if (n.name.name === "dangerouslySetInnerHTML") {
          let obj = n.value?.expression, html = obj?.type === "ObjectExpression" ? obj.properties[0]?.value : obj, u = unwrap(html);
          !u || isFixed(u) || u.type === "Identifier" && fixed.has(u.name) || isCall(u) && /sanitize|escape|purify|safe|JSON\.stringify|highlight/i.test(dotted(u.callee)) || add("js.unsafe-html", n, "dangerouslySetInnerHTML renders this value as markup. Nothing here shows that it was sanitised.");
        }
        break;
      case "AssignmentExpression":
        if (/(^|\.)(innerHTML|outerHTML)$/.test(dotted(n.left)) || n.left.property?.name === "innerHTML") {
          let u = unwrap(n.right);
          (u.type === "TemplateLiteral" ? u.expressions.length > 0 : u.type !== "StringLiteral" && !(isCall(u) && /sanitize|escape|purify/i.test(dotted(u.callee)))) && add("js.unsafe-html", n, "Assigning to innerHTML parses the value as markup, scripts included.");
        }
        /NODE_TLS_REJECT_UNAUTHORIZED$/.test(dotted(n.left)) && /^0?$/.test(String(n.right.value ?? "x")) && add("js.tls-disabled", n, "This turns off certificate checks for the whole process.");
        break;
      case "ObjectProperty": {
        let key = n.key?.name ?? n.key?.value;
        if (key === "rejectUnauthorized" && n.value?.value === !1 && add("js.tls-disabled", n, "rejectUnauthorized: false accepts any certificate, including an attacker's."), key === "credentials" && n.value?.value === !0 && parent?.type === "ObjectExpression") {
          let origin = parent.properties.find((p) => p.key?.name === "origin")?.value;
          origin && (origin.value === "*" || origin.value === !0) && add("js.cors-any-origin", n, "Every website may send requests with this visitor's cookies and read the answer.");
        }
        break;
      }
    }
    if (isCall(n) || n.type === "NewExpression") {
      let name = dotted(n.callee), method = lastPart(name) || (n.callee.property?.name ?? ""), args = n.arguments, arg0 = unwrap(args[0]);
      if ((name === "require" || n.callee.type === "Import") && arg0?.type === "StringLiteral" && imports.push(arg0.value), name === "eval" && isCall(n) || name === "Function" && n.type === "NewExpression") {
        let code2 = unwrap(args[args.length - 1]);
        code2 && code2.type !== "StringLiteral" && !(code2.type === "TemplateLiteral" && !code2.expressions.length) && add("js.eval", n, `${name} runs whatever string it is given.`);
      }
      if (name === "Math.random") {
        let owner = [...up].reverse().find((a) => a.type === "VariableDeclarator" || a.type === "AssignmentExpression" || a.type === "ObjectProperty" || isFunction(a)), label = owner ? isFunction(owner) ? functionName(owner, up[up.indexOf(owner) - 1]) : owner.type === "VariableDeclarator" ? dotted(owner.id) : owner.type === "ObjectProperty" ? owner.key?.name ?? "" : lastPart(dotted(owner.left)) : "";
        SECRET_NAME.test(label) && add("js.insecure-random", n, `${label} is built from Math.random, whose output can be predicted.`);
      }
      if (method === "createHash" && arg0?.type === "StringLiteral" && /^(md5|sha-?1)$/i.test(arg0.value)) {
        let stmt = [...up].reverse().find((a) => /Statement$|Declaration$/.test(a.type)) ?? n, near = lines.slice(lineOf(stmt) - 1, stmt.loc?.end.line ?? lineOf(stmt)).join(`
`), fn = [...up].reverse().find(isFunction);
        (PASSWORD_NAME.test(near) || fn && PASSWORD_NAME.test(functionName(fn, up[up.indexOf(fn) - 1]))) && add("js.weak-hash", n, `${arg0.value.toUpperCase()} is too fast to protect a password and too weak to sign with.`);
      }
      if (/^(jwt|jsonwebtoken)\.verify$/.test(name) && args[2]?.type === "ObjectExpression") {
        let alg = args[2].properties.find((p) => p.key?.name === "algorithms")?.value;
        alg?.type === "ArrayExpression" && alg.elements.some((e) => /^none$/i.test(e?.value ?? "")) && add("js.jwt-unverified", n, 'The algorithms list accepts "none", so a token without a signature passes.');
      }
      if (/^(jwt|jsonwebtoken)\.decode$/.test(name)) {
        let fn = [...up].reverse().find(isFunction);
        !contains(ast.program, (x) => isCall(x) && /(^|\.)(verify|jwtVerify)$/.test(dotted(x.callee))) && fn && add("js.jwt-unverified", n, "jwt.decode reads the token without checking its signature, and nothing in this file verifies it.");
      }
      if (name === "RegExp" && arg0?.type === "StringLiteral" && hasNestedQuantifier(arg0.value) && add("js.regex-backtracking", n, "A repeated group holds another repetition, so a near-match takes exponential time to reject."), method === "forEach" && isFunction(arg0) && arg0.async && contains(arg0.body, (x) => x.type === "AwaitExpression") && add("js.async-foreach", n, "forEach does not wait for this async callback. Code after it runs before the work is done, and a rejection is unhandled."), /^(React\.)?use(Layout)?Effect$/.test(name) && isFunction(arg0) && arg0.async && add("js.async-effect", n, "The effect returns a promise, so React cannot run a cleanup function."), method === "reduce" && isFunction(arg0) && arg0.params[0]?.type === "Identifier") {
        let acc = arg0.params[0].name, body = arg0.body.type === "BlockStatement" ? arg0.body.body.find((s) => s.type === "ReturnStatement")?.argument : arg0.body, u = unwrap(body);
        (u?.type === "ObjectExpression" ? u.properties : u?.type === "ArrayExpression" ? u.elements : []).some((p) => p?.type === "SpreadElement" && dotted(p.argument) === acc) && add("js.spread-in-reduce", n, `Every step copies all of ${acc}, so the work grows with the square of the input.`);
      }
      if (/^(it|test|describe|context)\.only$/.test(name) && add("test.focused", n, `${name} skips every other test in the run.`), parent?.type === "ExpressionStatement" && isCall(n) && asyncFns.has(name.replace(/^this\./, "")) && [...up].reverse().find(isFunction) && add("js.floating-promise", n, `${name} is async, but nothing waits for it or handles its failure.`), SYNC_IO.test(method) && up.find((a) => isFunction(a) && isRequestHandler(a)) && add("js.sync-io-in-handler", n, `${method} blocks the event loop while this request handler runs.`), isCall(n) && SQLISH.test(method) && arg0) {
        let dynamic = arg0.type === "TemplateLiteral" ? arg0.expressions.map((e) => e) : arg0.type === "BinaryExpression" ? [arg0] : [], raw = lines.slice(lineOf(arg0) - 1, arg0.loc?.end.line ?? lineOf(arg0)).join(`
`);
        dynamic.some((e) => {
          let id = lastPart(dotted(e));
          return e.type === "BinaryExpression" ? /[`"']\s*\+|\+\s*[A-Za-z_$]/.test(raw) : !/^[A-Z][A-Z0-9_]*$/.test(id) && !isCall(unwrap(e));
        }) && /\b(select\s.+\sfrom|insert\s+into|update\s+\S+\s+set|delete\s+from)\b/is.test(raw) && add("js.dynamic-sql", n, "Variables are placed directly in the SQL text instead of being passed as parameters.");
      }
    }
    if (n.type === "AwaitExpression") {
      let fnAt = up.findLastIndex(isFunction), loop = up.slice(fnAt + 1).find((a) => isLoop2(a) && !(a.type === "ForOfStatement" && a.await)), call = unwrap(n.argument);
      if (loop && isCall(call)) {
        let inHeader = loop.right && lineOf(loop.right) === lineOf(n) && contains(loop.right, (x) => x === n), name = dotted(call.callee), method = lastPart(name) || (call.callee.property?.name ?? ""), object = name.includes(".") ? name.slice(0, name.lastIndexOf(".")) : "", remote = name === "fetch" || name === "axios" || REMOTE_METHOD.test(method) && REMOTE_OBJECT.test(object), paging = loop.type === "WhileStatement" || loop.type === "DoWhileStatement" || loop.type === "ForStatement" && !loop.test;
        remote && !inHeader && !paging && add("js.query-in-loop", n, `${name || method} is awaited once per pass, so the time grows with the number of items. If the order does not matter, batch it.`);
      }
    }
    if (isFunction(n)) {
      let name = functionName(n, parent), start = lineOf(n), complexity = complexityOf(n);
      functions.push({ name, line: start, lines: (n.loc?.end.line ?? start) - start + 1, complexity }), complexity > COMPLEXITY_LIMIT && add("code.complex-function", n, `${name === "anonymous" ? "This function" : name} has ${complexity} independent paths; ${COMPLEXITY_LIMIT} is a common limit.`);
      let deepest = null, max = 0;
      walk(n.body, (x, inner) => {
        if (isFunction(x)) return !1;
        if (!(x.type === "IfStatement" && inner[inner.length - 1]?.type === "IfStatement" && inner[inner.length - 1].alternate === x) && (isLoop2(x) || x.type === "IfStatement" || x.type === "SwitchStatement" || x.type === "TryStatement")) {
          let depth = inner.filter((a, i) => (isLoop2(a) || a.type === "IfStatement" || a.type === "SwitchStatement" || a.type === "TryStatement") && !(a.type === "IfStatement" && inner[i - 1]?.type === "IfStatement" && inner[i - 1].alternate === a)).length + 1;
          depth > max && ([max, deepest] = [depth, x]);
        }
      }), max >= NESTING_LIMIT && deepest && add("code.deep-nesting", deepest, `This block sits ${max} levels deep inside ${name === "anonymous" ? "the function" : name}.`);
    }
  });
  let taint = analyzeTaint(file, ast, lines), proven = new Set(taint.map((f) => f.line)), all = [...taint, ...findings.filter((f) => !((f.ruleId === "js.dynamic-sql" || f.ruleId === "js.eval") && proven.has(f.line)))];
  return { findings: dedupe(all), functions, imports };
}
var SQLISH = /^(query|execute|raw|run|all|get|exec|prepare|\$queryRawUnsafe|\$executeRawUnsafe)$/, dedupe = (list) => [...new Map(list.map((f) => [`${f.ruleId}:${f.line}`, f])).values()];

// src/engine/rules/manifest.ts
var INSTALL_HOOK = /^\s*"(preinstall|install|postinstall|prepare)"\s*:\s*"([^"]+)"/, HARMLESS_HOOK = /^(husky( install)?|patch-package|lefthook install|prisma generate|simple-git-hooks|npm run build|tsc|is-ci \|\| husky.*)$/, REMOTE_DEP = /^\s*"([^"]+)"\s*:\s*"((?:git\+|git:|https?:|github:)[^"]+)"/, KNOWN_REGISTRY = /^https:\/\/(registry\.npmjs\.org|registry\.yarnpkg\.com|npm\.pkg\.github\.com|codeload\.github\.com)\//;
function analyzeManifestDiff(file) {
  let out = [], name = file.path.slice(file.path.lastIndexOf("/") + 1), added = file.hunks.flatMap((h) => h.lines.filter((l) => l.kind === "add"));
  if (name === "package.json")
    for (let l of added) {
      let hook = INSTALL_HOOK.exec(l.text);
      hook && !HARMLESS_HOOK.test(hook[2]) && out.push({ ruleId: "deps.install-script", file: file.path, line: l.newNo, message: `"${hook[1]}" runs "${hook[2]}" on every install.`, evidence: l.text.trim() });
      let dep = REMOTE_DEP.exec(l.text);
      dep && !/^(homepage|url|repository|bugs|license|funding|\$schema)$/.test(dep[1]) && !/#[0-9a-f]{40}$/.test(dep[2]) && out.push({ ruleId: "deps.unpinned-source", file: file.path, line: l.newNo, message: `${dep[1]} is installed from ${dep[2]}, which can change at any time.`, evidence: l.text.trim() });
    }
  if (isLockfile(file.path) && /^(package-lock\.json|npm-shrinkwrap\.json|yarn\.lock)$/.test(name)) {
    for (let l of added) {
      let url = /"?resolved"?:?\s+"(https?:\/\/[^"]+)"/.exec(l.text)?.[1];
      url && !KNOWN_REGISTRY.test(url) && out.push({ ruleId: "deps.lockfile-registry", file: file.path, line: l.newNo, message: `A package now downloads from ${new URL(url).host}.`, evidence: l.text.trim().slice(0, 200) });
    }
    for (let h of file.hunks)
      h.lines.forEach((l, i) => {
        let prev = h.lines[i - 1], sri = /"?integrity"?:?\s+"?(sha\d+)-/, [now, was] = [sri.exec(l.text), prev && sri.exec(prev.text)];
        if (l.kind !== "add" || prev?.kind !== "del" || !now || !was || now[1] !== was[1]) return;
        h.lines.slice(Math.max(0, i - 5), i + 4).filter((x) => x.kind !== "ctx" && /"?(version|resolved)"?:?\s+"/.test(x.text)).length || out.push({ ruleId: "deps.lockfile-tampered", file: file.path, line: l.newNo, message: "The version and address are unchanged, but the package's hash is different.", evidence: l.text.trim().slice(0, 200) });
      });
  }
  return out;
}

// src/engine/rules/pipeline.ts
var import_yaml = __toESM(require_dist(), 1);
var UNTRUSTED = /\$\{\{[^}]*\b(github\.event\.(issue|pull_request)\.(title|body)|github\.event\.pull_request\.head\.(ref|label|repo\.default_branch)|github\.event\.(comment|review|review_comment|discussion)\.body|github\.event\.discussion\.title|github\.event\.head_commit\.(message|author\.(name|email))|github\.event\.commits|github\.event\.pages|github\.head_ref)\b/, PIPE_TO_SHELL = /\b(curl|wget)\b[^|;&\n]*\|\s*(sudo\s+(-\w+\s+)*)?(ba|z|da)?sh\b|\b(ba|z)?sh\s+(-c\s+["']?\$\(|<\()\s*(curl|wget)\b/, RUNS_CODE = /\b(npm|pnpm|yarn|bun|npx|make|pip|poetry|uv|pytest|tox|python3?|node|deno|gradlew?|mvnw?|cargo|go (run|test|build|generate)|bundle|rake|composer|docker (build|compose)|bash|sh)\b|(^|\s)\.\//, SHA = /@[0-9a-f]{40}$/, FIRST_PARTY = /^(actions|github)\//;
function analyzePipelineFile(path, content) {
  return isWorkflow(path) ? workflow(path, content) : isDockerfile(path) ? dockerfile(path, content) : isOtherCi(path) ? shellLines(path, content) : [];
}
function shellLines(path, content) {
  let lines = content.split(`
`), out = [];
  if (/\.ya?ml$/.test(path)) {
    let doc = (0, import_yaml.parseDocument)(content, { logLevel: "silent", customTags: [] });
    doc.errors.length && out.push(parseError(path, lines, doc.errors[0].linePos?.[0].line ?? 1, doc.errors[0].message));
  }
  return lines.forEach((l, i) => {
    /^\s*(#|\/\/)/.test(l) || (PIPE_TO_SHELL.test(l) && out.push({ ruleId: "ci.pipe-to-shell", file: path, line: i + 1, message: "The build runs whatever this address returns, unchecked.", evidence: l.trim() }), /--privileged\b/.test(l) && out.push({ ruleId: "ci.privileged-container", file: path, line: i + 1, message: "The container gets full access to the host.", evidence: l.trim() }));
  }), out;
}
var parseError = (file, lines, line, message) => ({
  ruleId: "ci.parse-error",
  file,
  line,
  message: `The YAML does not parse: ${message.split(`
`)[0].replace(/ at line .*$/, "")}. Its jobs were not checked.`,
  evidence: (lines[line - 1] ?? "").trim()
});
function workflow(path, content) {
  let lines = content.split(`
`), counter = new import_yaml.LineCounter(), doc = (0, import_yaml.parseDocument)(content, { lineCounter: counter, logLevel: "silent" });
  if (doc.errors.length) return [parseError(path, lines, counter.linePos(doc.errors[0].pos[0]).line, doc.errors[0].message)];
  let root = doc.contents;
  if (!(0, import_yaml.isMap)(root)) return [];
  let out = [], lineAt = (n) => {
    let range = n?.range;
    return range ? counter.linePos(range[0]).line : 1;
  }, add = (ruleId, line, message) => out.push({ ruleId, file: path, line, message, evidence: (lines[line - 1] ?? "").trim() }), key = (m, name) => m.items.find((p) => String((0, import_yaml.isScalar)(p.key) ? p.key.value : p.key) === name), str = (n) => (0, import_yaml.isScalar)(n) ? String(n.value ?? "") : "", on = key(root, "on") ?? key(root, "true"), triggers = /* @__PURE__ */ new Set();
  on?.value && ((0, import_yaml.isScalar)(on.value) ? triggers.add(str(on.value)) : (0, import_yaml.isSeq)(on.value) ? on.value.items.forEach((i) => triggers.add(str(i))) : (0, import_yaml.isMap)(on.value) && on.value.items.forEach((p) => triggers.add(str(p.key))));
  let fromForks = triggers.has("pull_request") || triggers.has("pull_request_target"), writeAll = (m) => {
    let p = key(m, "permissions");
    return p && str(p.value) === "write-all" && add("ci.write-all", lineAt(p.key), "permissions: write-all lets every step push code, publish packages and edit releases."), !!p;
  }, rootPermissions = writeAll(root), jobs = key(root, "jobs")?.value;
  if (!(0, import_yaml.isMap)(jobs)) return out;
  let missing = !1;
  for (let { key: jobKey, value: job } of jobs.items) {
    if (!(0, import_yaml.isMap)(job)) continue;
    !writeAll(job) && !rootPermissions && (missing = !0);
    let runsOn = key(job, "runs-on"), labels = (0, import_yaml.isSeq)(runsOn?.value) ? runsOn.value.items.map(str) : [str(runsOn?.value)];
    fromForks && labels.includes("self-hosted") && add("ci.self-hosted-fork", lineAt(runsOn.key), `Job ${str(jobKey)} runs pull request code on a self-hosted runner. On a public repository anyone can start it.`);
    let uses = key(job, "uses");
    if (uses) {
      let ref = str(uses.value);
      !ref.startsWith("./") && !SHA.test(ref) && add("ci.unpinned-action", lineAt(uses.value), `The reusable workflow ${ref} can change without a change here.`);
      let secrets = key(job, "secrets");
      str(secrets?.value) === "inherit" && !ref.startsWith("./") && add("ci.secrets-inherit", lineAt(secrets.key), `${ref} receives every secret of this repository.`);
    }
    let container = key(job, "container")?.value, options = (0, import_yaml.isMap)(container) ? key(container, "options") : void 0;
    options && /--privileged/.test(str(options.value)) && add("ci.privileged-container", lineAt(options.value), "The job container gets full access to the runner.");
    let steps = key(job, "steps")?.value;
    if ((0, import_yaml.isSeq)(steps))
      for (let step of steps.items) {
        if (!(0, import_yaml.isMap)(step)) continue;
        let use = key(step, "uses");
        if (use) {
          let ref = str(use.value);
          !/^(\.\/|docker:\/\/)/.test(ref) && !SHA.test(ref) && !FIRST_PARTY.test(ref) && add("ci.unpinned-action", lineAt(use.value), `${ref} is a tag or branch its owner can move at any time.`);
          let w = key(step, "with")?.value, ck = (0, import_yaml.isMap)(w) ? key(w, "ref") ?? key(w, "repository") : void 0;
          triggers.has("pull_request_target") && /^actions\/checkout@/.test(ref) && ck && /pull_request\.head|head_ref|refs\/pull/.test(str(ck.value)) && checkout(lineAt(ck.value), steps.items.slice(steps.items.indexOf(step) + 1));
          let script = (0, import_yaml.isMap)(w) ? key(w, "script") : void 0;
          /^actions\/github-script@/.test(ref) && script && injected(script.value);
        }
        let run = key(step, "run");
        run && (injected(run.value), eachLine(run.value, (l, n) => {
          /^\s*#/.test(l) || (PIPE_TO_SHELL.test(l) && add("ci.pipe-to-shell", n, "The build runs whatever this address returns, unchecked."), /docker\s+run\b.*--privileged/.test(l) && add("ci.privileged-container", n, "The container gets full access to the runner."));
        }));
      }
  }
  return missing && add("ci.no-permissions", lineAt(key(root, "jobs").key), "No permissions block, so the token gets the repository's default rights."), out;
  function checkout(line, after) {
    let runs = after.some((s) => (0, import_yaml.isMap)(s) && (RUNS_CODE.test(str(key(s, "run")?.value)) || /^\.\//.test(str(key(s, "uses")?.value))));
    add("ci.pwn-request", line, runs ? "This checks out the contributor's code, and a later step runs it with the repository's secrets and token in reach." : "This checks out the contributor's code in a privileged run. No later step visibly runs it, but one added line would."), runs || Object.assign(out[out.length - 1], { severity: "medium", action: "warn" });
  }
  function eachLine(node, fn) {
    if (!node?.range) return;
    let from = counter.linePos(node.range[0]).line, to = counter.linePos(Math.max(node.range[0], node.range[1] - 1)).line;
    for (let n = from; n <= to; n++) fn(lines[n - 1] ?? "", n);
  }
  function injected(node) {
    eachLine(node, (l, n) => {
      let m = UNTRUSTED.exec(l);
      m && add("ci.script-injection", n, `${m[1]} is pasted into the script before the shell reads it, so its text can end one command and start another.`);
    });
  }
}
function dockerfile(path, content) {
  let out = [], lines = content.split(`
`), stages = /* @__PURE__ */ new Set(), user = null, from = 0, entry = 0, add = (ruleId, line, message) => out.push({ ruleId, file: path, line, message, evidence: (lines[line - 1] ?? "").trim() });
  for (let i = 0; i < lines.length; i++) {
    let start = i + 1, text = lines[i];
    if (/^\s*#/.test(text) || !text.trim()) continue;
    for (; /\\\s*$/.test(text) && i + 1 < lines.length; ) text = text.replace(/\\\s*$/, " ") + lines[++i];
    let m = /^\s*(\w+)\s+(.*)$/.exec(text);
    if (!m) continue;
    let [, op, rest] = m;
    switch (op.toUpperCase()) {
      case "FROM": {
        let [image, , alias] = rest.replace(/--platform=\S+\s+/, "").split(/\s+/);
        if (from = start, user = null, entry = 0, !(stages.has(image) || image === "scratch" || image.includes("$")) && !image.includes("@sha256:")) {
          let tag = image.slice(image.lastIndexOf("/") + 1).split(":")[1];
          (!tag || tag === "latest") && add("docker.unpinned-base", start, `${image} means "whatever is newest", so builds are not repeatable.`);
        }
        /nonroot/.test(image) && (user = "nonroot"), alias && stages.add(alias);
        break;
      }
      case "USER":
        user = rest.trim();
        break;
      case "CMD":
      case "ENTRYPOINT":
        entry = start;
        break;
      case "ADD":
        /https?:\/\//.test(rest) && !/--checksum=/.test(rest) && add("docker.add-url", start, "Nothing checks what this address returned before it goes into the image.");
        break;
      case "RUN":
        PIPE_TO_SHELL.test(rest) && add("ci.pipe-to-shell", start, "The image build runs whatever this address returns, unchecked.");
        break;
      case "ENV":
      case "ARG": {
        let s = /\b(\w*(?:PASSWORD|SECRET|TOKEN|API_?KEY|PRIVATE_KEY)\w*)[=\s]+["']?([^\s"'$]{6,})/i.exec(rest);
        s && /\d/.test(s[2]) && !/example|dummy|change|placeholder/i.test(s[2]) && add("docker.secret-in-layer", start, `${s[1]} is stored in the image, readable by anyone who can pull it.`);
        break;
      }
    }
  }
  return from && entry && (user === null || /^(root|0)(:|$)/.test(user)) && add("docker.root", from, "The final stage never switches to another user."), out;
}

// src/engine/rules/python.ts
var RULES = [
  { id: "py.sql-injection", re: /\.(execute|executemany|raw)\(\s*(f["']|["'][^"']*["']\s*(%\s*[\w(]|\+|\.format\())/, message: "The SQL text is formatted with Python values instead of being passed as parameters." },
  { id: "py.shell-true", re: /\b(subprocess\.\w+|Popen|run|call|check_output)\(.*shell\s*=\s*True|\bos\.(system|popen)\(\s*(f["']|[^"')\s]|["'][^"']*["']\s*(%|\+|\.format))/, not: /\(\s*["'][^"'{]*["']\s*,\s*shell\s*=\s*True/, message: "The command goes through a shell, so metacharacters in a value run as commands." },
  { id: "py.eval", re: /(?<![\w.])(eval|exec)\(\s*(?!["'])[\w([]/, not: /def (eval|exec)|literal_eval/, message: "This runs whatever string it receives." },
  { id: "py.unsafe-deserialize", re: /\b(pickle|cPickle|dill|marshal|shelve)\.loads?\(|\byaml\.load\((?!.*(SafeLoader|CSafeLoader))/, message: "Loading this data can run code hidden in it." },
  { id: "py.tls-disabled", re: /\bverify\s*=\s*False\b|_create_unverified_context/, message: "Any certificate is accepted, including an attacker's." },
  { id: "py.mutable-default", re: /^\s*(async\s+)?def\s+\w+\(.*=\s*(\[\]|\{\}|set\(\)|list\(\)|dict\(\))\s*[,):]/, message: "Every call shares this one object, so changes leak between calls." },
  { id: "py.bare-except", re: /^\s*except\s*:/, message: "This also catches KeyboardInterrupt and SystemExit." },
  { id: "py.request-no-timeout", re: /\brequests\.(get|post|put|patch|delete|head|request)\([^)]*\)/, not: /timeout\s*=/, message: "Without a timeout this call can wait forever." }
];
function analyzePython(file, lines) {
  let out = [], doc = !1;
  for (let [line, raw] of lines) {
    let quotes = (raw.match(/"""|'''/g) ?? []).length, inside = doc;
    if (quotes % 2 === 1 && (doc = !doc), inside || /^\s*#/.test(raw)) continue;
    let text = raw.replace(/\s#\s.*$/, "");
    for (let r2 of RULES) r2.re.test(text) && !r2.not?.test(text) && out.push({ ruleId: r2.id, file, line, message: r2.message, evidence: raw.trim() });
    /^\s*(breakpoint\(\)|import pdb|pdb\.set_trace\(\))/.test(text) && out.push({ ruleId: "code.debug-left", file, line, message: "This stops the program and waits for a debugger.", evidence: raw.trim() });
  }
  return out;
}
function pythonFunctions(source) {
  let lines = source.split(`
`), out = [];
  return lines.forEach((text, i) => {
    let m = /^(\s*)(?:async\s+)?def\s+(\w+)/.exec(text);
    if (!m) return;
    let end = i + 1, complexity = 1, body = /:\s*(#.*)?$/.test(text);
    for (; end < lines.length; end++) {
      let l = lines[end];
      if (!l.trim()) continue;
      let indent = l.length - l.trimStart().length;
      if (!body) {
        body = /:\s*(#.*)?$/.test(l);
        continue;
      }
      if (indent <= m[1].length) break;
      /^\s*(if|elif|for|while|except|case)\b/.test(l) && complexity++, complexity += (l.replace(/#.*$/, "").match(/\s(and|or)\s/g) ?? []).length;
    }
    out.push({ name: m[2], line: i + 1, lines: end - i, complexity });
  }), out;
}

// src/engine/rules/registry.ts
var r = (id, agent, severity, action, title, why, fix, cwe) => ({
  id,
  agent,
  severity,
  action,
  title,
  why,
  fix,
  cwe
}), RULES2 = [
  // Security: data flow
  r("js.sql-injection", "security", "critical", "block", "SQL built from request data", "A caller can rewrite the query and read or change any row.", "Pass values as parameters: db.query('\u2026 WHERE id = $1', [id]).", "CWE-89"),
  r("js.command-injection", "security", "critical", "block", "Shell command built from request data", "A caller can run their own commands on the server.", "Use execFile with an argument array and a fixed program name.", "CWE-78"),
  r("js.code-injection", "security", "critical", "block", "Request data executed as code", "A caller controls what the process runs.", "Parse the input as data, or map it to a fixed set of operations.", "CWE-94"),
  r("js.path-traversal", "security", "high", "block", "File path taken from request data", "Values such as ../../.env reach files outside the intended folder.", "Resolve the path, then check that it still starts with the folder you allow.", "CWE-22"),
  r("js.ssrf", "security", "high", "block", "Server request to a caller-chosen URL", "A caller can reach internal services and cloud metadata through the server.", "Check the host against an allowlist before the request.", "CWE-918"),
  r("js.reflected-xss", "security", "high", "block", "Request data written into HTML", "A crafted link runs script in the visitor's browser.", "Escape the value, or render it through a template that escapes by default.", "CWE-79"),
  r("js.open-redirect", "security", "medium", "warn", "Redirect to a caller-chosen address", "Phishing links can borrow this domain.", "Accept only relative paths or an allowlist of hosts.", "CWE-601"),
  // Security: patterns
  r("js.dynamic-sql", "security", "medium", "warn", "SQL assembled from variables", "Safe today only if every caller passes trusted values.", "Use query parameters for values and an allowlist for column names.", "CWE-89"),
  r("js.unsafe-html", "security", "medium", "warn", "Raw HTML inserted into the page", "Any untrusted part of the value runs as script.", "Render as text, or sanitise with a library such as DOMPurify first.", "CWE-79"),
  r("js.eval", "security", "high", "warn", "Dynamic code execution", "eval and new Function run whatever string they receive.", "Replace with JSON.parse or an explicit lookup.", "CWE-95"),
  r("js.insecure-random", "security", "high", "warn", "Math.random used for a secret", "Its output can be predicted from earlier values.", "Use crypto.randomUUID() or crypto.randomBytes().", "CWE-338"),
  r("js.weak-hash", "security", "high", "warn", "MD5 or SHA-1 used for a password or signature", "Both are fast to brute-force and have known collisions.", "Use scrypt, argon2 or bcrypt for passwords and SHA-256 for signatures.", "CWE-327"),
  r("js.jwt-unverified", "security", "critical", "block", "JWT accepted without a signature check", "Anyone can write their own token.", "Call jwt.verify with a fixed algorithms list.", "CWE-347"),
  r("js.tls-disabled", "security", "high", "block", "TLS certificate checks turned off", "Anyone on the network path can read and change the traffic.", "Remove the override and trust the right CA instead.", "CWE-295"),
  r("js.cors-any-origin", "security", "high", "warn", "Any origin allowed with credentials", "Every website can make signed-in requests on a visitor's behalf.", "List the origins you trust.", "CWE-942"),
  r("js.timing-compare", "security", "medium", "warn", "Secret compared with ===", "Response time reveals how many characters matched.", "Use crypto.timingSafeEqual.", "CWE-208"),
  r("py.sql-injection", "security", "high", "block", "SQL built with string formatting", "Any untrusted value in the string changes the query.", "Pass values as the second argument of execute().", "CWE-89"),
  r("py.shell-true", "security", "high", "warn", "Shell command built from variables", "Shell metacharacters in the value run as commands.", "Pass a list of arguments and drop shell=True.", "CWE-78"),
  r("py.eval", "security", "high", "warn", "eval or exec on a variable", "Runs whatever string it receives.", "Use ast.literal_eval or json.loads.", "CWE-95"),
  r("py.unsafe-deserialize", "security", "high", "warn", "Unsafe deserialisation", "pickle and yaml.load can run code while loading.", "Use json, or yaml.safe_load.", "CWE-502"),
  r("py.tls-disabled", "security", "high", "block", "TLS certificate checks turned off", "Anyone on the network path can read and change the traffic.", "Remove verify=False.", "CWE-295"),
  r("secrets.hardcoded", "security", "critical", "block", "Credential committed to the repository", "It stays in git history even after the line is removed.", "Revoke it now, then load the new one from the environment.", "CWE-798"),
  // Bugs
  r("js.async-foreach", "bugs", "high", "warn", "async callback passed to forEach", "forEach ignores the promises, so later code runs first and errors are lost.", "Use for\u2026of with await, or await Promise.all(items.map(\u2026)).", "CWE-703"),
  r("js.floating-promise", "bugs", "medium", "warn", "Async call without await", "A failure becomes an unhandled rejection and ordering is not guaranteed.", "Await it, return it, or attach .catch().", "CWE-703"),
  r("js.empty-catch", "bugs", "medium", "warn", "Error swallowed", "The failure leaves no trace, so the next bug report has nothing to go on.", "Log it, rethrow it, or say in a comment why it is safe to ignore.", "CWE-390"),
  r("js.assign-in-condition", "bugs", "high", "warn", "Assignment inside a condition", "The condition tests the assigned value, not equality.", "Use === to compare.", "CWE-481"),
  r("js.self-compare", "bugs", "high", "warn", "Value compared with itself", "The result never changes.", "Compare with the value you meant.", "CWE-571"),
  r("js.async-effect", "bugs", "medium", "warn", "async function passed to useEffect", "React receives a promise where it expects a cleanup function.", "Declare the async function inside the effect and call it.", void 0),
  r("js.unreachable", "bugs", "medium", "warn", "Code after return or throw", "These statements never run.", "Remove them, or move them above the exit.", "CWE-561"),
  r("py.mutable-default", "bugs", "medium", "warn", "Mutable default argument", "The same list or dict is shared by every call.", "Default to None and create it inside the function.", void 0),
  r("py.bare-except", "bugs", "medium", "warn", "Bare except", "Also catches KeyboardInterrupt and SystemExit, and hides typos.", "Catch the exceptions you expect.", "CWE-396"),
  // Performance
  r("js.query-in-loop", "performance", "medium", "warn", "Remote call awaited inside a loop", "Each pass waits for the one before it; 100 items take 100 round trips.", "Fetch in one batch, or run the calls together with Promise.all.", "CWE-1073"),
  r("js.sync-io-in-handler", "performance", "medium", "warn", "Blocking file or process call in a request handler", "Every other request waits until it finishes.", "Use the promise-based version.", "CWE-400"),
  r("js.regex-backtracking", "performance", "high", "warn", "Regular expression with exponential backtracking", "A short crafted string can hang the process.", "Remove the nested quantifier.", "CWE-1333"),
  r("js.spread-in-reduce", "performance", "low", "warn", "Accumulator copied on every reduce step", "Copying grows with the result, so the total work is quadratic.", "Mutate a local accumulator, or use Object.fromEntries.", void 0),
  r("py.request-no-timeout", "performance", "medium", "warn", "HTTP request without a timeout", "A server that never answers blocks the worker forever.", "Pass timeout=\u2026.", "CWE-400"),
  // Readability
  r("code.complex-function", "readability", "low", "warn", "Function with many branches", "Hard to test fully and easy to break.", "Split out the branches that stand on their own.", "CWE-1121"),
  r("code.deep-nesting", "readability", "low", "warn", "Deeply nested code", "Readers must hold every outer condition in mind.", "Return early, or extract the inner block.", "CWE-1124"),
  r("code.debug-left", "readability", "low", "warn", "Debug statement left in", "debugger stops the browser; stray prints leak data to logs.", "Remove it.", "CWE-489"),
  r("code.merge-marker", "bugs", "critical", "block", "Merge conflict marker committed", "The file does not parse.", "Resolve the conflict.", void 0),
  // Practices
  r("test.missing", "practices", "low", "warn", "Behaviour changed without a test", "The next change can undo this one unnoticed.", "Add a test that fails without this change.", void 0),
  r("test.focused", "practices", "high", "block", "Focused test committed", ".only skips the rest of the suite, so CI passes without running it.", "Remove .only.", void 0),
  r("deps.install-script", "practices", "high", "warn", "Install script added", "It runs on every machine that installs the package.", "Move it to an explicit command.", "CWE-829"),
  r("deps.unpinned-source", "practices", "medium", "warn", "Dependency from a git or HTTP address", "The code behind the address can change without a version bump.", "Use a published version, or pin a commit.", "CWE-829"),
  r("deps.lockfile-tampered", "pipeline", "high", "warn", "Lockfile hash changed without a version change", "The same version now resolves to different code.", "Regenerate the lockfile from a clean checkout and compare.", "CWE-345"),
  r("deps.lockfile-registry", "pipeline", "high", "warn", "Lockfile resolves to an unusual registry", "The package comes from somewhere other than the public registry.", "Confirm the host is one you run.", "CWE-829"),
  // Docs
  r("docs.env-undocumented", "docs", "low", "warn", "New environment variable without documentation", "The next deploy fails, or silently uses a default.", "Add it to .env.example or the README.", void 0),
  // Pipeline
  r("ci.pwn-request", "pipeline", "critical", "block", "pull_request_target runs code from the pull request", "Anyone who opens a pull request gets the repository's secrets.", "Use pull_request, or split the privileged step into workflow_run.", "CWE-829"),
  r("ci.script-injection", "pipeline", "critical", "block", "Contributor text pasted into a shell script", "A branch name or title can contain shell commands.", 'Put the value in env: and read it as "$VAR".', "CWE-78"),
  r("ci.unpinned-action", "pipeline", "high", "warn", "Third-party action at a movable tag", "Whoever controls the tag controls your build.", "Pin the full commit SHA.", "CWE-829"),
  r("ci.write-all", "pipeline", "high", "warn", "Workflow token can write everything", "One compromised step can push code and releases.", "Grant only the scopes each job needs.", "CWE-250"),
  r("ci.no-permissions", "pipeline", "medium", "warn", "Workflow without a permissions block", "The token gets the repository default, which may be read and write.", "Add permissions: contents: read.", "CWE-250"),
  r("ci.self-hosted-fork", "pipeline", "high", "block", "Self-hosted runner reachable from forks", "A fork's pull request runs on your own machine.", "Use hosted runners for pull_request.", "CWE-829"),
  r("ci.pipe-to-shell", "pipeline", "high", "warn", "Downloaded script piped to a shell", "The build runs whatever the server returns that day.", "Download, check the hash, then run.", "CWE-494"),
  r("ci.privileged-container", "pipeline", "high", "warn", "Privileged container", "It can take over the host.", "Add only the capability you need.", "CWE-250"),
  r("ci.secrets-inherit", "pipeline", "medium", "warn", "All secrets passed to a reusable workflow", "It receives secrets it does not need.", "Pass the named secrets only.", "CWE-200"),
  r("ci.parse-error", "pipeline", "medium", "warn", "CI file does not parse", "It cannot be checked, so it is never reported as clean.", "Fix the YAML.", void 0),
  r("docker.root", "pipeline", "medium", "warn", "Container runs as root", "A break-out starts with full rights.", "Add a USER instruction to the final stage.", "CWE-250"),
  r("docker.unpinned-base", "pipeline", "medium", "warn", "Base image without a fixed version", "The same Dockerfile builds something different tomorrow.", "Use a version tag, or better a digest.", "CWE-829"),
  r("docker.add-url", "pipeline", "medium", "warn", "ADD from a URL without a checksum", "Whatever the server returns ends up in the image.", "Add --checksum=sha256:\u2026.", "CWE-494"),
  r("docker.secret-in-layer", "pipeline", "high", "block", "Secret baked into an image layer", "Anyone who can pull the image can read it.", "Use RUN --mount=type=secret.", "CWE-522")
], RULE_BY_ID = new Map(RULES2.map((x) => [x.id, x]));

// src/engine/rules/secrets.ts
var PATTERNS = [
  { name: "AWS access key", re: /\b((?:AKIA|ASIA)[0-9A-Z]{16})\b/ },
  { name: "GitHub token", re: /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/ },
  { name: "Slack token", re: /\b(xox[abprs]-[A-Za-z0-9-]{20,})/ },
  { name: "Stripe live key", re: /\b([sr]k_live_[A-Za-z0-9]{20,})\b/ },
  { name: "Google API key", re: /\b(AIza[0-9A-Za-z_-]{35})\b/ },
  { name: "Anthropic API key", re: /\b(sk-ant-[A-Za-z0-9_-]{30,})/ },
  { name: "OpenAI API key", re: /\b(sk-(?:proj-)?[A-Za-z0-9_-]{40,})/ },
  { name: "npm token", re: /\b(npm_[A-Za-z0-9]{36})\b/ },
  { name: "SendGrid key", re: /\b(SG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43})\b/ },
  { name: "Private key", re: /(-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY(?: BLOCK)?-----)/ },
  { name: "Database URL with a password", re: /\b((?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp):\/\/[^\s:@/'"`]+:[^\s@/'"`]{6,}@[^\s'"`]+)/ }
], ASSIGNED = /(?:^|[^A-Za-z0-9_-])([A-Za-z0-9_-]*(?:password|passwd|secret|api[_-]?key|access[_-]?token|auth[_-]?token|private[_-]?key|client[_-]?secret))["']?\s*[:=]\s*["'`]([^"'`\s]{12,})["'`]/i, PLACEHOLDER = /example|sample|placeholder|changeme|change[_-]me|your[_-]?|xxxx|dummy|fake|redacted|<[^>]+>|\$\{|\{\{|%\(|process\.env|localhost|127\.0\.0\.1|user:pass|:password@|\*{3,}|\.\.\.|test|^[a-z]+([_-][a-z]+)*$/i;
function entropy(s) {
  let counts = /* @__PURE__ */ new Map();
  for (let c of s) counts.set(c, (counts.get(c) ?? 0) + 1);
  let bits = 0;
  for (let n of counts.values()) bits -= n / s.length * Math.log2(n / s.length);
  return bits;
}
var mask = (s) => `${s.slice(0, Math.min(6, Math.floor(s.length / 4)))}\u2026(${s.length} characters)`;
function scanSecrets(file, lines) {
  let out = [], exampleUntil = 0;
  for (let [line, text] of lines) {
    if (text.length > 2e3) continue;
    /\bexamples?["']?\s*[:=]/i.test(text) && (exampleUntil = line + 8);
    let add = (name, value) => out.push({ ruleId: "secrets.hardcoded", file, line, message: `${name} in source: ${mask(value)}. Treat it as leaked.`, evidence: text.trim().split(value).join(mask(value)) }), known = PATTERNS.map((p) => ({ p, m: p.re.exec(text) })).find((x) => x.m && !PLACEHOLDER.test(x.p.name === "Private key" ? "" : x.m[1]));
    if (known) {
      add(known.p.name, known.m[1]);
      continue;
    }
    let m = ASSIGNED.exec(text);
    m && line > exampleUntil && !PLACEHOLDER.test(m[2]) && entropy(m[2]) >= 3.5 && /\d/.test(m[2]) && add(`Value assigned to ${m[1]}`, m[2]);
  }
  return out;
}

// src/engine/types.ts
var SEVERITIES = ["critical", "high", "medium", "low", "info"], severityRank = (s) => SEVERITIES.indexOf(s);

// src/engine/review.ts
var MAX_FILE = 6e5;
function analyzeFile(path, content, onFunctions) {
  if (content.length > MAX_FILE) return [];
  let lines = content.split(`
`), numbered = lines.map((t, i) => [i + 1, t]), out = [];
  isLockfile(path) || out.push(...scanSecrets(path, numbered)), (isWorkflow(path) || isDockerfile(path) || isOtherCi(path)) && out.push(...analyzePipelineFile(path, content));
  let lang = langOf(path);
  if (lang === "js" && !isGenerated(path)) {
    let js = analyzeJs(path, content);
    js && (out.push(...js.findings), onFunctions?.(js.functions));
  }
  if (lang === "py" && out.push(...analyzePython(path, numbered)), isSource(path) && /^<{7} /m.test(content) && /^>{7} /m.test(content)) {
    let line = lines.findIndex((l) => l.startsWith("<<<<<<< ")) + 1;
    out.push({ ruleId: "code.merge-marker", file: path, line, message: "An unresolved merge conflict was committed.", evidence: lines[line - 1] });
  }
  return out;
}
function toFinding(raw, policy, lines) {
  let rule = RULE_BY_ID.get(raw.ruleId);
  if (!rule) throw new Error(`Rule ${raw.ruleId} is not in the registry`);
  let action = policy[rule.id] ?? raw.action ?? rule.action;
  return action === "off" ? null : {
    id: "",
    agent: rule.agent,
    source: "static",
    ruleId: rule.id,
    severity: raw.severity ?? rule.severity,
    title: rule.title,
    message: raw.message,
    file: raw.file,
    line: raw.line,
    evidence: raw.evidence ?? "",
    suggestion: raw.suggestion ?? rule.fix,
    cwe: rule.cwe,
    trace: raw.trace,
    flaggedBy: [rule.agent],
    confidence: raw.trace ? 95 : rule.severity === "low" ? 75 : 88,
    action,
    verification: judgeStatic(raw, lines)
  };
}
function reviewStatic({ diff, contents, policy = {} }) {
  let out = [];
  for (let file of diff) {
    if (file.status === "deleted" || file.binary) continue;
    let added = addedLines(file), content = contents?.get(file.path) ?? sparseContent(file), lines = new Map(content.split(`
`).map((t, i) => [i + 1, t])), introduced = (f) => added.has(f.line) || !!f.trace?.some((s) => added.has(s.line)), raw = [...analyzeFile(file.path, content).filter(introduced), ...analyzeManifestDiff(file)];
    for (let r2 of raw) {
      let f = toFinding(r2, policy, lines);
      f && out.push(f);
    }
  }
  for (let r2 of changeLevel(diff, contents)) {
    let f = toFinding(r2, policy, /* @__PURE__ */ new Map());
    f && out.push(f);
  }
  return out;
}
function changeLevel(diff, contents) {
  let out = [], live2 = diff.filter((f) => f.status !== "deleted"), source = live2.filter((f) => isSource(f.path) && !isTest(f.path) && !isGenerated(f.path) && !/(^|\/)[\w.-]*config[\w.-]*\.[a-z]+$/i.test(f.path)), changed = source.reduce((n, f) => n + f.additions, 0), firstAdded = (f) => [...addedLines(f)][0] ?? 1;
  if ((contents ? [...contents.keys()].some(isTest) : !1) && changed >= 20 && !diff.some((f) => isTest(f.path))) {
    let biggest = [...source].sort((a, b) => b.additions - a.additions)[0];
    out.push({ ruleId: "test.missing", file: biggest.path, line: firstAdded(biggest), message: `${changed} lines of source were added in ${source.length} ${source.length === 1 ? "file" : "files"} and no test changed.`, evidence: visibleLines(biggest).get(firstAdded(biggest))?.text.trim() });
  }
  let documented = /* @__PURE__ */ new Set(), known = /* @__PURE__ */ new Set(), ENV = /process\.env\.([A-Z][A-Z0-9_]{2,})|process\.env\[["']([A-Z][A-Z0-9_]{2,})["']\]|os\.(?:environ\.get|getenv)\(["']([A-Z][A-Z0-9_]{2,})["']|os\.environ\[["']([A-Z][A-Z0-9_]{2,})["']\]/g;
  for (let [path, text] of contents ?? [])
    if (/(^|\/)(\.env\.[\w.]*(example|sample|template)|example\.env|README[^/]*|docker-compose[^/]*|app\.json)$|\.mdx?$/i.test(path)) for (let m of text.matchAll(/\b[A-Z][A-Z0-9_]{2,}\b/g)) documented.add(m[0]);
  if (contents) {
    let touched = new Set(live2.map((f) => f.path));
    for (let [path, text] of contents) if (isSource(path) && !touched.has(path)) for (let m of text.matchAll(ENV)) known.add(m[1] ?? m[2] ?? m[3] ?? m[4]);
    let seen = /* @__PURE__ */ new Set();
    for (let f of source)
      for (let h of f.hunks) {
        let before = h.lines.filter((l) => l.kind !== "add").map((l) => l.text).join(`
`);
        for (let l of h.lines)
          if (l.kind === "add")
            for (let m of l.text.matchAll(ENV)) {
              let name = m[1] ?? m[2] ?? m[3] ?? m[4];
              /^(NODE_ENV|CI|HOME|PATH|PORT|DEBUG|TZ|USER|VERCEL\w*)$/.test(name) || documented.has(name) || known.has(name) || seen.has(name) || before.includes(name) || (seen.add(name), out.push({ ruleId: "docs.env-undocumented", file: f.path, line: l.newNo, message: `${name} is read here but not mentioned in any example env file or README.`, evidence: l.text.trim() }));
            }
      }
  }
  return out;
}
function finalize(findings) {
  let refutedLast = (f) => f.verification.status === "refuted" ? 1 : 0;
  return findings.sort((a, b) => refutedLast(a) - refutedLast(b) || severityRank(a.severity) - severityRank(b.severity) || b.confidence - a.confidence || a.file.localeCompare(b.file) || a.line - b.line), findings.forEach((f, i) => f.id = `F${i + 1}`), findings;
}

// src/engine/sarif.ts
var LEVEL = { critical: "error", high: "error", medium: "warning", low: "note", info: "note" }, SCORE = { critical: "9.5", high: "8.0", medium: "5.5", low: "3.0", info: "1.0" };
function toSarif(all) {
  let findings = all.filter((f) => f.verification.status !== "refuted");
  return {
    $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    version: "2.1.0",
    runs: [
      {
        tool: {
          driver: {
            name: "CodeLens",
            informationUri: "https://github.com/rajeevkumar-05/CodeLens",
            rules: [...new Set(findings.map((f) => f.ruleId ?? `llm.${f.agent}`))].map((id) => {
              let rule = RULE_BY_ID.get(id), sample = findings.find((f) => (f.ruleId ?? `llm.${f.agent}`) === id);
              return {
                id,
                shortDescription: { text: rule?.title ?? `Raised by the ${sample.agent} reviewer` },
                fullDescription: { text: rule?.why ?? "Found by a language model and checked against the change." },
                help: { text: rule?.fix ?? "See the finding." },
                properties: { "security-severity": SCORE[rule?.severity ?? sample.severity], tags: [sample.agent, ...rule?.cwe ? [`external/cwe/${rule.cwe.toLowerCase()}`] : []] }
              };
            })
          }
        },
        results: findings.map((f) => ({
          ruleId: f.ruleId ?? `llm.${f.agent}`,
          level: LEVEL[f.severity],
          message: { text: f.suggestion ? `${f.message}

Fix: ${f.suggestion}` : f.message },
          locations: [{ physicalLocation: { artifactLocation: { uri: f.file, uriBaseId: "%SRCROOT%" }, region: { startLine: Math.max(1, f.line) } } }],
          ...f.trace?.length ? {
            codeFlows: [
              {
                threadFlows: [
                  { locations: f.trace.map((s) => ({ location: { physicalLocation: { artifactLocation: { uri: f.file, uriBaseId: "%SRCROOT%" }, region: { startLine: s.line } }, message: { text: s.note } } })) }
                ]
              }
            ]
          } : {}
        }))
      }
    ]
  };
}

// src/engine/packages.ts
var PURL = { npm: "npm", PyPI: "pypi", Go: "golang", "crates.io": "cargo" }, purl = (p) => `pkg:${PURL[p.ecosystem]}/${p.ecosystem === "npm" ? p.name.replace(/^@/, "%40") : p.name}@${encodeURIComponent(p.version)}`;
function reachable(roots, links) {
  let seen = /* @__PURE__ */ new Set(), queue = [...roots];
  for (let n = queue.pop(); n; n = queue.pop()) seen.has(n) || (seen.add(n), queue.push(...links.get(n) ?? []));
  return seen;
}
var support = (path) => isTest(path) || isExample(path);
function readPackages(files) {
  let out = /* @__PURE__ */ new Map(), add = (p) => {
    support(p.source) && (p.dev = !0);
    let id = purl(p), old = out.get(id);
    old ? (old.direct ||= p.direct, old.dev &&= p.dev) : out.set(id, p);
  }, direct = /* @__PURE__ */ new Set(), runtimeRoots = /* @__PURE__ */ new Set();
  for (let f of files)
    if (basename(f.path) === "package.json") {
      let pkg = safeJson(f.content), runtime = Object.keys({ ...pkg?.dependencies, ...pkg?.optionalDependencies });
      for (let n of [...runtime, ...Object.keys(pkg?.devDependencies ?? {})]) direct.add(n);
      if (!support(f.path)) for (let n of runtime) runtimeRoots.add(n);
    }
  let npm = (name, version, source, extra = {}) => {
    /^\d/.test(version) && add({ ecosystem: "npm", name, version, dev: !1, direct: direct.has(name), source, ...extra });
  }, npmGraph = (path, locked, links) => {
    let runtime = reachable(runtimeRoots, links);
    for (let [name, version] of locked) npm(name, version, path, { dev: !runtime.has(name) });
  };
  for (let { path, content } of files) {
    let name = basename(path);
    if (name === "package-lock.json" || name === "npm-shrinkwrap.json") {
      let lock = safeJson(content);
      if (lock?.packages)
        for (let [key, v] of Object.entries(lock.packages)) {
          let at = key.lastIndexOf("node_modules/");
          if (at < 0 || v.link || !v.version) continue;
          let pkgName = v.name ?? key.slice(at + 13);
          npm(pkgName, v.version, path, { dev: !!v.dev || !!v.devOptional, license: typeof v.license == "string" ? v.license : void 0, direct: direct.has(pkgName) && at === 0 });
        }
      else {
        let visit = (deps) => {
          for (let [n, v] of Object.entries(deps ?? {}))
            npm(n, String(v.version ?? ""), path, { dev: !!v.dev }), visit(v.dependencies);
        };
        visit(lock?.dependencies);
      }
    } else if (name === "yarn.lock") {
      let locked = [], links = /* @__PURE__ */ new Map();
      for (let block of content.split(/\n(?=\S)/)) {
        let head = /^"?(@?[^@"\s]+)@/.exec(block), version = /^\s+version:?\s+"?([^"\s]+)"?/m.exec(block)?.[1];
        if (!head || !version || /^__metadata/.test(block)) continue;
        let deps = [...block.matchAll(/\n {2}(?:optionalD|d)ependencies:((?:\n {4}.*)+)/g)].flatMap((m) => [...m[1].matchAll(/\n {4}"?(@?[^"\s:]+)/g)].map((x) => x[1]));
        links.set(head[1], [...links.get(head[1]) ?? [], ...deps]), /@workspace:/.test(block) || locked.push([head[1], version]);
      }
      npmGraph(path, locked, links);
    } else if (name === "bun.lock") {
      let lock = safeJson(content.replace(/,(\s*[}\]])/g, "$1")), locked = [], links = /* @__PURE__ */ new Map();
      for (let entry of Object.values(lock?.packages ?? {})) {
        let m = /^(@?[^@]+)@(\d.*)$/.exec(entry?.[0] ?? "");
        if (!m) continue;
        let meta = entry.find((x) => x && typeof x == "object");
        locked.push([m[1], m[2]]), links.set(m[1], [...links.get(m[1]) ?? [], ...Object.keys({ ...meta?.dependencies, ...meta?.optionalDependencies })]);
      }
      npmGraph(path, locked, links);
    } else if (name === "pnpm-lock.yaml") {
      let locked = [], links = /* @__PURE__ */ new Map(), section = "", current = "", inDeps = !1;
      for (let line of content.split(`
`))
        if (/^\S/.test(line)) section = line;
        else if (/^(packages|snapshots):/.test(section)) {
          let m = /^ {2}['"]?\/?(@?[^@/'"\s]+(?:\/[^@/'"\s]+)?)[@/](\d[^('":\s]*)/.exec(line);
          if (m)
            current = m[1], inDeps = !1, section.startsWith("packages") && locked.push([m[1], m[2]]);
          else if (/^ {4}\S/.test(line)) inDeps = /^ {4}(optionalD|d)ependencies:/.test(line);
          else if (inDeps) {
            let dep = /^ {6}['"]?(@?[^'":\s]+)/.exec(line)?.[1];
            dep && links.set(current, [...links.get(current) ?? [], dep]);
          }
        }
      npmGraph(path, locked, links);
    } else if (/^requirements[\w.-]*\.txt$/.test(name))
      for (let line of content.split(`
`)) {
        let m = /^\s*([A-Za-z0-9][\w.-]*)(?:\[[^\]]*\])?\s*==\s*([\w.!+-]+)/.exec(line);
        m && add({ ecosystem: "PyPI", name: m[1].toLowerCase().replace(/[._]/g, "-"), version: m[2], dev: /dev|test/.test(name), direct: !0, source: path });
      }
    else if (name === "uv.lock") {
      let locked = [], links = /* @__PURE__ */ new Map(), own = [];
      for (let block of content.split("[[package]]").slice(1)) {
        let n = /^name = "([^"]+)"/m.exec(block)?.[1], v = /^version = "([^"]+)"/m.exec(block)?.[1];
        if (!n) continue;
        let shipped = block.split(/^\[package\.(?:dev-dependencies|metadata)/m)[0];
        links.set(n, [...shipped.slice(shipped.indexOf(`"${n}"`) + n.length).matchAll(/\{ name = "([^"]+)"/g)].map((m) => m[1])), /^source = \{ (editable|virtual|directory) = /m.test(block) ? own.push(n) : v && locked.push([n, v]);
      }
      let runtime = reachable(own, links);
      for (let [n, v] of locked) add({ ecosystem: "PyPI", name: n, version: v, dev: own.length > 0 && !runtime.has(n), direct: own.some((o) => links.get(o).includes(n)), source: path });
    } else if (name === "poetry.lock" || name === "Cargo.lock") {
      let eco = name === "Cargo.lock" ? "crates.io" : "PyPI";
      for (let block of content.split("[[package]]").slice(1)) {
        let n = /^name = "([^"]+)"/m.exec(block)?.[1], v = /^version = "([^"]+)"/m.exec(block)?.[1];
        n && v && (eco === "PyPI" || /^source = /m.test(block)) && add({ ecosystem: eco, name: n, version: v, dev: /^category = "dev"/m.test(block) || /^groups = \[/m.test(block) && !/^groups = \[[^\]]*"main"/m.test(block), direct: !1, source: path });
      }
    } else if (name === "go.mod")
      for (let m of content.matchAll(/^\s*(?:require\s+)?([\w.-]+\.[a-z]+\/\S+)\s+(v\d\S*)(\s*\/\/ indirect)?/gm)) add({ ecosystem: "Go", name: m[1], version: m[2], dev: !1, direct: !m[3], source: path });
  }
  return [...out.values()].sort((a, b) => Number(b.direct) - Number(a.direct) || a.name.localeCompare(b.name));
}
function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

// src/engine/scan.ts
var gradeOf = (score) => score >= 90 ? "A" : score >= 80 ? "B" : score >= 65 ? "C" : score >= 50 ? "D" : "F", LANGUAGE = { ts: "TypeScript", tsx: "TypeScript", mts: "TypeScript", cts: "TypeScript", js: "JavaScript", jsx: "JavaScript", mjs: "JavaScript", cjs: "JavaScript", py: "Python", go: "Go", java: "Java", kt: "Kotlin", kts: "Kotlin", c: "C", h: "C", cc: "C++", cpp: "C++", cxx: "C++", hpp: "C++", rs: "Rust", rb: "Ruby", php: "PHP" }, clamp = (n) => Math.max(0, Math.min(100, Math.round(n))), GRAPH_LIMIT = 220;
function scanRepository(files, policy = {}, vulnerabilities = []) {
  let source = files.filter((f) => isSource(f.path) && !isGenerated(f.path)), product = source.filter((f) => !isTest(f.path) && !isExample(f.path)), tests = source.filter((f) => isTest(f.path)), lineCount = (f) => f.content.split(`
`).length, graph = buildGraph(files), findings = [], metrics = /* @__PURE__ */ new Map(), languages = /* @__PURE__ */ new Map();
  for (let f of source) {
    let lang = LANGUAGE[f.path.slice(f.path.lastIndexOf(".") + 1).toLowerCase()];
    lang && languages.set(lang, (languages.get(lang) ?? 0) + lineCount(f));
  }
  for (let f of files) {
    if (isGenerated(f.path) || isLockfile(f.path) || !(isWorkflow(f.path) || isDockerfile(f.path) || isOtherCi(f.path) || isSource(f.path) || /\.(env|ya?ml|json|toml|ini|properties|tf|sh)$/.test(f.path)) || isSource(f.path) && (isTest(f.path) || isExample(f.path))) continue;
    let lines = new Map(f.content.split(`
`).map((t, i) => [i + 1, t]));
    for (let raw of analyzeFile(f.path, f.content, (list) => metrics.set(f.path, list))) {
      if (judgeStatic(raw, lines).status === "refuted") continue;
      let finding = toFinding(raw, policy, lines);
      finding && findings.push(finding);
    }
    langOf(f.path) === "py" && metrics.set(f.path, pythonFunctions(f.content));
  }
  let functions = [...metrics.values()].flat(), complex = functions.filter((f) => f.complexity > 15), cycles = findCycles(graph), inCycle = new Set(cycles.flat()), has = (re) => files.some((f) => re.test(f.path)), productLines = product.reduce((n, f) => n + lineCount(f), 0), testLines = tests.reduce((n, f) => n + lineCount(f), 0), long = product.filter((f) => lineCount(f) > 600), ratio = productLines ? testLines / productLines : 0, signals = [];
  functions.length && signals.push({ id: "complexity", label: "Simple functions", weight: 25, score: clamp(100 - complex.length / functions.length * 900), detail: `${complex.length} of ${functions.length} functions have more than 15 paths` }), product.length && (signals.push({ id: "size", label: "File size", weight: 15, score: clamp(100 - long.length / product.length * 250), detail: `${long.length} of ${product.length} files are longer than 600 lines` }), signals.push({ id: "tests", label: "Tests", weight: 25, score: clamp(Math.min(1, ratio / 0.6) * 100), detail: tests.length ? `${testLines.toLocaleString("en")} test lines for ${productLines.toLocaleString("en")} source lines` : "No test files found" }), signals.push({ id: "cycles", label: "No import cycles", weight: 15, score: clamp(100 - inCycle.size / Math.max(1, graph.nodes.length) * 300 - Math.min(20, cycles.length * 4)), detail: cycles.length ? `${cycles.length} ${cycles.length === 1 ? "cycle" : "cycles"} across ${inCycle.size} files` : "None found" }));
  let basics = [
    ["README", has(/^README/i)],
    ["licence", has(/^(LICEN[CS]E|COPYING)/i)],
    ["contributing guide", has(/(^|\/)CONTRIBUTING/i)],
    ["CI", has(/^\.github\/workflows\/|^\.gitlab-ci|^\.circleci\/|^azure-pipelines|^Jenkinsfile/)]
  ], absent = basics.filter(([, ok]) => !ok).map(([n]) => n);
  signals.push({ id: "basics", label: "Project basics", weight: 10, score: clamp((basics.length - absent.length) / basics.length * 100), detail: absent.length ? `Missing: ${absent.join(", ")}` : "README, licence, contributing guide and CI are present" });
  let bugs = findings.filter((f) => f.agent === "bugs" || f.agent === "performance");
  signals.push({ id: "defects", label: "Likely defects", weight: 10, score: clamp(100 - bugs.length / Math.max(1, productLines / 1e3) * 25), detail: `${bugs.length} bug or performance ${bugs.length === 1 ? "finding" : "findings"}` });
  let weight = signals.reduce((n, s) => n + s.weight, 0), health = clamp(signals.reduce((n, s) => n + s.score * s.weight, 0) / weight), hotspots = product.map((f) => {
    let fns = metrics.get(f.path) ?? [], worst = fns.reduce((m, x) => !m || x.complexity > m.complexity ? x : m, null), node = graph.nodes[graph.index.get(f.path)], complexity = fns.reduce((n, x) => n + x.complexity - 1, 0), dependents = node?.in.length ?? 0;
    return { path: f.path, complexity, worst, dependents, lines: lineCount(f), score: Math.round(complexity * Math.log2(2 + dependents)) };
  }).filter((h) => h.score > 0).sort((a, b) => b.score - a.score).slice(0, 12), shown = graph.nodes.map((n, i) => ({ n, i })).filter(({ n }) => n.in.length + n.out.length > 0).sort((a, b) => b.n.rank - a.n.rank).slice(0, GRAPH_LIMIT), position = new Map(shown.map(({ i }, at) => [i, at])), edges = [];
  return shown.forEach(({ n }, at) => n.out.forEach((j) => position.has(j) && edges.push([at, position.get(j)]))), {
    files: files.length,
    lines: source.reduce((n, f) => n + lineCount(f), 0),
    languages: [...languages].map(([name, lines]) => ({ name, lines })).sort((a, b) => b.lines - a.lines),
    health: { score: health, grade: gradeOf(health), signals },
    posture: postureOf(findings, vulnerabilities),
    hotspots,
    cycles: cycles.slice(0, 20),
    graph: {
      nodes: shown.map(({ n }) => ({ path: n.path, rank: n.rank, dependents: n.in.length, imports: n.out.length, lines: n.lines, group: groupOf(n.path) })),
      edges,
      totalNodes: graph.nodes.length,
      totalEdges: graph.edges
    },
    findings: finalize(findings),
    packages: readPackages(files)
  };
}
function groupOf(path) {
  let parts = path.split("/").slice(0, -1);
  for (; parts.length > 1 && /^(src|lib|app|packages|apps|source)$/.test(parts[0]); ) parts.shift();
  return parts[0] ?? basename(path);
}
function postureOf(findings, vulnerabilities) {
  let COST = { critical: 28, high: 12, medium: 5, low: 1, info: 0, unknown: 2 }, groups = /* @__PURE__ */ new Map(), add = (key, cost) => {
    let g = groups.get(key) ?? { cost, n: 0 };
    g.n++, groups.set(key, g);
  };
  for (let f of findings) (f.agent === "security" || f.agent === "pipeline" || f.ruleId?.startsWith("deps.")) && add(f.ruleId ?? f.id, COST[f.severity]);
  for (let v of vulnerabilities) add(`vuln:${v.severity}:${v.dev}`, COST[v.severity] * (v.dev ? 0.25 : 0.6));
  let penalty = 0;
  for (let g of groups.values()) penalty += g.cost * (1 + Math.log2(g.n) * 0.35);
  let score = clamp(100 * Math.exp(-penalty / 90));
  return { score, grade: gradeOf(score) };
}

// src/engine/synthesize.ts
var live = (findings) => findings.filter((f) => f.verification.status !== "refuted"), countBySeverity = (findings) => {
  let out = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
  for (let f of findings) out[f.severity]++;
  return out;
}, plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
function decideVerdict(findings) {
  let open = live(findings), proven = open.filter((f) => f.verification.status === "verified");
  return proven.some((f) => f.severity === "critical" || f.action === "block") ? "request_changes" : open.some((f) => f.severity === "critical" || f.severity === "high") ? proven.filter((f) => f.severity === "high").length >= 2 ? "request_changes" : "comment" : open.some((f) => f.severity === "medium") ? "comment" : "approve";
}
function assessRisk(diff, findings, blast) {
  let factors = [], counts = countBySeverity(live(findings)), f = Math.min(45, counts.critical * 30 + counts.high * 14 + counts.medium * 5 + counts.low);
  factors.push({ label: "Open findings", points: f, max: 45, detail: f ? `${plural(counts.critical, "critical", "critical")}, ${counts.high} high, ${counts.medium} medium, ${counts.low} low` : "None" });
  let dependents = blast?.total ?? 0, reach = blast ? Math.min(20, Math.round(6 * Math.log2(1 + dependents / 2))) : 0;
  factors.push({ label: "Blast radius", points: reach, max: 20, detail: blast ? `${plural(dependents, "file")} depend on what changed` : "Not available for a pasted diff" });
  let areas = /* @__PURE__ */ new Map();
  for (let d of diff) if (!isTest(d.path)) for (let s of SENSITIVE) s.re.test(d.path) && !areas.has(s.label) && areas.set(s.label, d.path);
  let sensitive = Math.min(15, areas.size * 8);
  factors.push({ label: "Sensitive areas", points: sensitive, max: 15, detail: areas.size ? [...areas.keys()].join(", ") : "None touched" });
  let own = diff.filter((d) => !isLockfile(d.path) && !isGenerated(d.path)), lines = own.reduce((n, d) => n + d.additions + d.deletions, 0), size = Math.min(12, Math.round(lines / 60));
  factors.push({ label: "Size", points: size, max: 12, detail: `${plural(lines, "changed line")} in ${plural(own.length, "file")}` });
  let code2 = own.filter((d) => isSource(d.path) && !isTest(d.path)).reduce((n, d) => n + d.additions, 0), tests = own.filter((d) => isTest(d.path)).reduce((n, d) => n + d.additions, 0), gap = code2 < 20 ? 0 : tests === 0 ? 8 : tests / code2 < 0.2 ? 4 : 0;
  factors.push({ label: "Tests", points: gap, max: 8, detail: code2 < 20 ? "Little source code changed" : tests ? `${plural(tests, "test line")} for ${plural(code2, "source line")}` : "No test changed" });
  let score = factors.reduce((n, x) => n + x.points, 0);
  return { score, level: score >= 65 ? "severe" : score >= 40 ? "high" : score >= 20 ? "moderate" : "low", factors };
}
function summarize(diff, findings, verdict, blast) {
  let open = live(findings), counts = countBySeverity(open), size = `${plural(diff.length, "file")}, +${diff.reduce((n, f) => n + f.additions, 0)} \u2212${diff.reduce((n, f) => n + f.deletions, 0)}`, found = ["critical", "high", "medium", "low"].filter((s) => counts[s]).map((s) => `${counts[s]} ${s}`), parts = [`This change touches ${size}.`];
  if (!open.length) parts.push("The reviewers raised nothing that held up.");
  else {
    parts.push(`${plural(open.length, "finding")} held up: ${found.join(", ")}.`);
    let top = open[0], lower = /^[A-Z][a-z]/.test(top.title) && !/^Math/.test(top.title) ? top.title[0].toLowerCase() + top.title.slice(1) : top.title;
    counts.critical + counts.high && parts.push(`Start at ${top.file}:${top.line}: ${lower}.`);
  }
  blast && blast.total >= 5 && parts.push(`${blast.total} other files depend on the changed code.`), verdict === "approve" && open.length && parts.push("Nothing here should hold up the merge.");
  let seen = /* @__PURE__ */ new Set(), topActions = open.filter((f) => f.severity !== "low" && f.severity !== "info").filter((f) => !seen.has(f.ruleId ?? f.title) && seen.add(f.ruleId ?? f.title)).slice(0, 3).map((f) => `${f.file}:${f.line}: ${f.suggestion ?? f.title}`);
  return { summary: parts.join(" "), topActions };
}

// cli/codelens.ts
var HELP = `codelens [review] [options]   review the changes since a base branch
codelens scan [options]       grade the whole repository

  --base <ref>        what to compare with (default: origin/HEAD, main or master)
  --format <name>     text, json, sarif or markdown (default: text)
  --out <file>        write the result to a file instead of the screen
  --sarif <file>      also write SARIF to this file
  --fail-on <level>   block, critical, high, medium or never (default: block)
  --policy <file>     rule settings (default: .codelens.json when present)
  --cwd <dir>         repository to look at (default: here)

Exit code 1 means a finding reached the --fail-on level, 2 means CodeLens could not run.`, Stop = class extends Error {
}, { values: opt, positionals } = parseArgs({
  allowPositionals: !0,
  options: { base: { type: "string" }, format: { type: "string", default: "text" }, out: { type: "string" }, sarif: { type: "string" }, "fail-on": { type: "string", default: "block" }, policy: { type: "string" }, cwd: { type: "string", default: "." }, help: { type: "boolean", short: "h" } }
}), cwd = resolve(opt.cwd), git = (...args) => execFileSync("git", ["-c", "core.quotepath=off", ...args], { cwd, encoding: "utf8", maxBuffer: 512 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] }), tryGit = (...args) => {
  try {
    return git(...args).trim();
  } catch {
    return null;
  }
};
function readTree() {
  let files = [];
  for (let path of git("ls-files", "-z", "--cached", "--others", "--exclude-standard").split("\0"))
    if (!(!path || /\.(png|jpe?g|gif|webp|ico|pdf|zip|gz|woff2?|ttf|mp4|wasm|exe|dll|so)$/i.test(path)))
      try {
        let full = join(cwd, path), s = statSync(full);
        if (!s.isFile() || s.size > (/lock|go\.mod/.test(path) ? 1e7 : 5e5)) continue;
        let content = readFileSync(full, "utf8");
        content.slice(0, 1e3).includes("\0") || files.push({ path, content });
      } catch {
      }
  return files;
}
function readPolicy() {
  let file = opt.policy ? resolve(opt.policy) : join(cwd, ".codelens.json"), text;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    if (opt.policy) throw new Stop(`Cannot read the policy file ${file}.`);
    return {};
  }
  let rules;
  try {
    rules = JSON.parse(text).rules ?? {};
  } catch {
    throw new Stop(`${file} is not valid JSON.`);
  }
  for (let [id, action] of Object.entries(rules)) {
    if (!RULE_BY_ID.has(id)) throw new Stop(`${basename2(file)} names a rule that does not exist: ${id}`);
    if (!["block", "warn", "off"].includes(action)) throw new Stop(`${basename2(file)}: ${id} must be block, warn or off.`);
  }
  return rules;
}
function findBase() {
  let asked = opt.base?.trim();
  if (asked?.startsWith("-")) throw new Stop("--base must be a branch or a commit.");
  for (let ref of asked ? [asked] : ["origin/HEAD", "origin/main", "origin/master", "main", "master"]) {
    let sha = tryGit("merge-base", ref, "HEAD");
    if (sha) return sha;
  }
  throw new Stop(asked ? `No common history with ${asked}. In CI, check out with fetch-depth: 0.` : "No base branch found. Name one with --base.");
}
var COLOR = { critical: 35, high: 31, medium: 33, low: 36, info: 90 }, paint = (code2, text) => process.stdout.isTTY && !opt.out && !process.env.NO_COLOR ? `\x1B[${code2}m${text}\x1B[0m` : text, asText = (list) => list.map((f) => `${paint(COLOR[f.severity], f.severity.padEnd(8))} ${f.file}:${f.line}
         ${f.title}  ${paint(90, f.ruleId ?? "")}
         ${f.message}${f.suggestion ? `
         Fix: ${f.suggestion}` : ""}`).join(`

`), cell = (s) => s.replace(/\|/g, "\\|").replace(/\s+/g, " "), asMarkdown = (head, list) => `${head}

${list.length ? `| Severity | Where | Finding |
| --- | --- | --- |
${list.slice(0, 50).map((f) => `| ${f.severity} | \`${f.file}:${f.line}\` | **${cell(f.title)}.** ${cell(f.message)} |`).join(`
`)}` : "Nothing held up."}${list.length > 50 ? `

And ${list.length - 50} more.` : ""}
`;
function main() {
  if (opt.help)
    return console.log(HELP), 0;
  let command = positionals[0] ?? "review";
  if (!["review", "scan"].includes(command)) throw new Stop(`Unknown command: ${command}

${HELP}`);
  if (!["text", "json", "sarif", "markdown"].includes(opt.format)) throw new Stop(`Unknown format: ${opt.format}`);
  if (!["block", "critical", "high", "medium", "never"].includes(opt["fail-on"])) throw new Stop(`Unknown --fail-on level: ${opt["fail-on"]}`);
  if (tryGit("rev-parse", "--is-inside-work-tree") !== "true") throw new Stop(`${cwd} is not a git repository.`);
  let policy = readPolicy(), files = readTree(), findings, json, text, heading;
  if (command === "scan") {
    let s = scanRepository(files, policy);
    findings = s.findings, json = s, heading = `## CodeLens scan

Health **${s.health.grade}** (${s.health.score}), security posture **${s.posture.grade}** (${s.posture.score}), ${s.files} files.`, text = `Health ${s.health.grade} ${s.health.score}   Posture ${s.posture.grade} ${s.posture.score}   ${s.files} files, ${s.lines} lines
${s.health.signals.map((x) => `  ${String(x.score).padStart(3)}  ${x.label}: ${x.detail}`).join(`
`)}

${asText(findings)}`;
  } else {
    let diff = parseDiff(git("diff", "--no-color", "--no-ext-diff", "--find-renames", findBase()));
    if (!diff.length)
      return console.log("Nothing changed since the base."), 0;
    findings = finalize(mergeDuplicates(reviewStatic({ diff, contents: new Map(files.map((f) => [f.path, f.content])), policy })).findings);
    let blast = blastRadius(buildGraph(files), diff.map((d) => d.path)), verdict = decideVerdict(findings), risk = assessRisk(diff, findings, blast), { summary } = summarize(diff, findings, verdict, blast), label = { approve: "Ready to merge", comment: "Needs a look", request_changes: "Changes needed" }[verdict];
    json = { verdict, risk, summary, findings, blast }, heading = `## CodeLens: ${label}

${summary}

Merge risk ${risk.score} of 100.`, text = `${paint(1, label)}   risk ${risk.score}/100
${summary}

${asText(live(findings))}`;
  }
  let open = live(findings), sarif = () => `${JSON.stringify(toSarif(findings), null, 2)}
`, output = { text: () => `${text.trimEnd()}
`, json: () => `${JSON.stringify(json, null, 2)}
`, sarif, markdown: () => asMarkdown(heading, open) }[opt.format]();
  opt.out ? writeFileSync(resolve(opt.out), output) : process.stdout.write(output), opt.sarif && writeFileSync(resolve(opt.sarif), sarif()), process.env.GITHUB_STEP_SUMMARY && appendFileSync(process.env.GITHUB_STEP_SUMMARY, asMarkdown(heading, open));
  let level = opt["fail-on"];
  return level === "never" ? 0 : level === "block" ? open.some((f) => f.action === "block") ? 1 : 0 : open.some((f) => severityRank(f.severity) <= severityRank(level)) ? 1 : 0;
}
try {
  process.exitCode = main();
} catch (e) {
  console.error(e instanceof Stop ? e.message : e), process.exitCode = 2;
}
