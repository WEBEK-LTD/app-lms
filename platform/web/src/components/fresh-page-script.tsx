import { FRESH_QUERY } from "../lib/geo-vary";

/**
 * 270.8 A page kept by Netlify's cache while an update went live. The update
 * empties the cache, but a visit the earlier version was still answering is
 * kept after that, for up to five minutes: a page that asks for scripts the
 * update took away, so it stopped with "This page couldn't load" (seen on
 * the home page on 28 December 2026, 14:57 to 15:02 UTC).
 *
 * This small script runs in <head>, before those files are asked for. When
 * one of the site's own scripts or style sheets is gone (404, not a slow or
 * blocked network), the page is asked for again, once, at an address the
 * cache holds nothing for (`?fresh=…`, geo-vary.ts), and the address is put
 * back as it was. The style sheets stand before it in <head> and hold it back
 * until they have answered, so one that is gone has failed before it listens:
 * it looks at those itself. Such a link has no sheet, or one whose rules Chrome
 * won't let anyone read; one that came has rules and is never asked for. Ten seconds after the page has loaded it stops looking: a
 * tab left open isn't loaded again under someone's hands.
 */
export const FRESH_SCRIPT = `try{(function(){var q=/([?&])${FRESH_QUERY}=\\d+(&|$)/,s=location.search;if(q.test(s)){s=s.replace(q,function(m,a,b){return b?a:""});history.replaceState(history.state,"",location.pathname+s+location.hash);return}var f=function(e){var t=e.target,n=t&&t.tagName,u=n==="SCRIPT"?t.src:n==="LINK"&&t.rel==="stylesheet"?t.href:"";g(u)},g=function(u){if(!u||u.indexOf(location.origin+"/_next/static/")!==0)return;fetch(u,{method:"HEAD",cache:"no-store"}).then(function(r){if(r.status!==404||!f)return;f=null;location.replace(location.pathname+s+(s?"&":"?")+"${FRESH_QUERY}="+Date.now()+location.hash)}).catch(function(){})};addEventListener("error",f,true);document.querySelectorAll('link[rel="stylesheet"]').forEach(function(l){try{if(l.sheet.cssRules.length)return}catch(x){}g(l.href)});addEventListener("load",function(){setTimeout(function(){if(f){removeEventListener("error",f,true);f=null}},10000)})})()}catch(e){}`;

export function FreshPageScript() {
  return <script id="yallapp-fresh" dangerouslySetInnerHTML={{ __html: FRESH_SCRIPT }} />;
}
