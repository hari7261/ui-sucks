import * as React from 'react';
import { catalog } from './catalog';
import pkg from '../../../package.json';
import './docs.css';

const repo = 'https://github.com/hari7261/ui-sucks';
const npm = 'https://www.npmjs.com/package/ui-sucks';
type Release = {tag_name:string; name:string|null; published_at:string|null; html_url:string; body:string|null; prerelease:boolean};
type Registry = {'dist-tags':Record<string,string>; time:Record<string,string>; versions:Record<string,unknown>};
const groups = [...new Set(catalog.map(item=>item.group))];
const route = () => window.location.hash.slice(1).replace(/^\//,'') || 'overview';
const compare = (a:string,b:string) => {
  const left = a.split('.').map(Number), right = b.split('.').map(Number);
  for(let i=0;i<3;i++){const diff=(left[i]??0)-(right[i]??0);if(diff)return diff;}return 0;
};
function Copy({value}:{value:string}) {
  const [status,setStatus] = React.useState('Copy');
  return <button className="copy" type="button" onClick={async()=>{try{await navigator.clipboard.writeText(value);setStatus('Copied');}catch{setStatus('Select code to copy');}}} aria-live="polite">{status}</button>;
}
function Code({value}:{value:string}) {return <div className="code"><div className="code-bar"><span>Code</span><Copy value={value}/></div><pre><code>{value}</code></pre></div>;}
function useReleaseData() {
  const [registry,setRegistry]=React.useState<Registry|null>(null);
  const [releases,setReleases]=React.useState<Release[]|null>(null);
  const [errors,setErrors]=React.useState<string[]>([]);
  React.useEffect(()=>{
    const controller=new AbortController();
    async function load<T,>(url:string, name:string, save:(v:T)=>void){
      try{
        const response=await fetch(url,{signal:controller.signal});
        if(!response.ok)throw new Error(String(response.status));
        const data=await response.json() as T;
        save(data);
      }catch{if(!controller.signal.aborted)setErrors(previous=>[...previous,name]);}
    }
    void load<Registry>('https://registry.npmjs.org/ui-sucks','npm registry',setRegistry);
    void load<Release[]>('https://api.github.com/repos/hari7261/ui-sucks/releases?per_page=100','GitHub releases',setReleases);
    return ()=>controller.abort();
  },[]);
  return {registry,releases,errors};
}
function ReleaseHistory({registry,releases,errors}:ReturnType<typeof useReleaseData>){
  const versions=registry?Object.keys(registry.versions).filter(v=>/^\d+\.\d+\.\d+$/.test(v)).sort((a,b)=>compare(b,a)):[];
  return <><p className="eyebrow">Package history</p><h1>Releases</h1><p className="lead">Published npm versions and GitHub release notes are fetched independently, so a source change is never mistaken for a published package.</p>
    <div className="facts"><div><span>npm latest</span><strong>{registry?.['dist-tags']?.latest??'Not verified'}</strong></div><div><span>Docs source</span><strong>{pkg.version}</strong></div><div><span>Stable npm releases</span><strong>{registry?versions.length:'—'}</strong></div></div>
    {errors.length>0&&<p role="status" className="notice">Could not load {errors.join(' and ')}. Use the official links below.</p>}
    {!registry&&!errors.includes('npm registry')&&<p role="status">Loading npm versions…</p>}
    <h2>npm publication history</h2>
    {versions.map(version=><article className="release-row" key={version}><div><h3>v{version}</h3><p>{registry?.time?.[version]?new Date(registry.time[version]).toLocaleDateString(undefined,{dateStyle:'long'}):'Date unavailable'}</p></div><a href={npm+'/v/'+version}>Package details ↗</a></article>)}
    <h2>GitHub release notes</h2>
    {!releases&&!errors.includes('GitHub releases')&&<p role="status">Loading release notes…</p>}
    {releases?.map(release=><article className="release-note" key={release.tag_name}><div className="release-row"><div><h3>{release.name||release.tag_name}{release.prerelease?' (prerelease)':''}</h3><p>{release.published_at?new Date(release.published_at).toLocaleDateString(undefined,{dateStyle:'long'}):'Date unavailable'}</p></div><a href={release.html_url}>Full release ↗</a></div>{release.body&&<p className="release-body">{release.body}</p>}</article>)}
    <p className="external-links"><a href={npm+'?activeTab=versions'}>All npm versions ↗</a><a href={repo+'/releases'}>All GitHub releases ↗</a><a href={repo+'/blob/main/CHANGELOG.md'}>Repository changelog ↗</a></p></>;
}
function App(){
  const [page,setPage]=React.useState(route);
  const [query,setQuery]=React.useState('');
  const [mobile,setMobile]=React.useState(false);
  const content=React.useRef<HTMLElement>(null);
  const release=useReleaseData();
  React.useEffect(()=>{function change(){setPage(route());setMobile(false);window.scrollTo(0,0);content.current?.focus();}window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change);},[]);
  const item=catalog.find(entry=>entry.id===page);
  const matches=catalog.filter(entry=>(entry.name+' '+entry.group+' '+entry.description+' '+entry.imports).toLowerCase().includes(query.trim().toLowerCase()));
  React.useEffect(()=>{document.title=(item?.name??(page==='releases'?'Releases':page==='installation'?'Installation':'Documentation'))+' | ui-sucks';},[item,page]);
  const availability = (since:string) => release.registry ? (release.registry.versions?.[since]?'Published from v'+since:'Source preview · v'+since+' not verified on npm') : 'Introduced in v'+since+' · npm availability unverified';
  return <div className="site">
    <a href="#main-content" className="skip" onClick={e=>{e.preventDefault();content.current?.focus();}}>Skip to content</a>
    <header className="top"><a className="brand" href="#/overview"><span className="brand-mark">u/</span>ui-sucks<span className="brand-sub">Documentation</span></a><nav aria-label="External resources"><a href={repo}>GitHub ↗</a><a href={npm}>npm ↗</a><button className="mobile-toggle" aria-expanded={mobile} aria-controls="sidebar" onClick={()=>setMobile(v=>!v)}>{mobile?'Close menu':'Menu'}</button></nav></header>
    <div className="layout"><aside id="sidebar" className={mobile?'sidebar show':'sidebar'}><label className="search-label" htmlFor="search">Find a component</label><input id="search" className="search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search components…"/>
      <nav aria-label="Documentation"><div className="nav-section"><p>Start here</p>{[['overview','Overview'],['installation','Installation'],['releases','Releases']].map(([id,label])=><a key={id} href={'#/'+id} aria-current={page===id?'page':undefined}>{label}</a>)}</div>
      {groups.map(group=>{const entries=matches.filter(entry=>entry.group===group);return entries.length>0&&<div className="nav-section" key={group}><p>{group}</p>{entries.map(entry=><a href={'#/'+entry.id} key={entry.id} aria-current={page===entry.id?'page':undefined}>{entry.name}</a>)}</div>;})}
      {matches.length===0&&<p role="status">No matching components.</p>}</nav>
      <p className="side-foot">MIT license · React 18+<br/>Source version {pkg.version}</p></aside>
      <main ref={content} tabIndex={-1} id="main-content" className="main">
        {item?<><p className="eyebrow">{item.group} / Component reference</p><h1>{item.name}</h1><p className="lead">{item.description}</p><p className="version-note">{availability(item.since)}</p><div className="toc"><a href="#preview" onClick={e=>{e.preventDefault();document.getElementById('preview')?.scrollIntoView();}}>Preview</a><a href="#usage" onClick={e=>{e.preventDefault();document.getElementById('usage')?.scrollIntoView();}}>Usage</a><a href="#api" onClick={e=>{e.preventDefault();document.getElementById('api')?.scrollIntoView();}}>API</a></div>
        <section id="preview"><h2>Interactive preview</h2><div className="preview" key={item.id}><item.preview/></div><p className="small">This preview renders the real library component from the current source build, not a mockup.</p></section>
        <section id="usage"><h2>Usage</h2><Code key={item.id} value={"import { "+item.imports+" } from 'ui-sucks';\n\n"+item.code}/></section>
        <section id="api"><h2>API reference</h2><div className="table-scroll"><table><thead><tr><th>Prop / API</th><th>Type</th><th>Purpose</th></tr></thead><tbody>{item.api.map(([name,type,description])=><tr key={name}><td><code>{name}</code></td><td><code>{type}</code></td><td>{description}</td></tr>)}</tbody></table></div><p className="small">Key public props are shown; see exported TypeScript declarations for complete signatures and native attributes.</p></section>
        <section><h2>Interaction &amp; accessibility</h2><p>{item.behavior}</p><p className="small">Manual assistive-technology verification is not a claim of conformance.</p></section>
        <div className="next-links"><a href="#/overview">← All components</a><a href={repo+'/tree/main/src/components'}>Browse source ↗</a></div></>
        :page==='releases'?<ReleaseHistory {...release}/>
        :page==='installation'?<><p className="eyebrow">Getting started</p><h1>Installation</h1><p className="lead">Install the npm package in a React project. React and React DOM are peer dependencies.</p><h2>npm</h2><Code value="npm install ui-sucks react react-dom"/><h2>pnpm</h2><Code value="pnpm add ui-sucks react react-dom"/><h2>First component</h2><Code value={"import { Button } from 'ui-sucks/button';\n\nexport function App() {\n  return <Button>Save</Button>;\n}"}/><p>For Next.js, put interactive components inside a client component. The library also includes ESM, CJS and TypeScript declarations.</p><p className="notice">New components shown in the source preview may not yet be published. Check <a href="#/releases">release history</a> before using them.</p></>
        :page==='overview'?<><p className="eyebrow">React component library</p><h1>Interfaces built on useful primitives.</h1><p className="lead">Explore every component family, try its behavior and copy an example. A practical reference for building interfaces with React, TypeScript and your own design system.</p>
        <div className="hero-actions"><a className="primary" href="#/installation">Get started</a><a className="secondary" href="#/releases">Release history</a></div><div className="facts"><div><span>Component families</span><strong>{catalog.length}</strong></div><div><span>Published npm latest</span><strong>{release.registry?.['dist-tags']?.latest??'Unverified'}</strong></div><div><span>License</span><strong>MIT</strong></div></div>
        <h2>Component index</h2><p>Each page contains a working example, source usage, key props and interaction notes.</p>{groups.map(group=><section className="index-group" key={group}><h3>{group}</h3>{catalog.filter(entry=>entry.group===group).map(entry=><a className="index-row" href={'#/'+entry.id} key={entry.id}><strong>{entry.name}</strong><span>{entry.description}</span><span aria-hidden="true">↗</span></a>)}</section>)}</>
        :<><h1>Page not found</h1><p>Choose a page in the component index.</p><a href="#/overview">Return to overview</a></>}
        <footer>ui-sucks · Open source under MIT. <a href={repo+'/issues'}>Report an issue ↗</a></footer>
      </main>
    </div>
  </div>;
}
export default App;
