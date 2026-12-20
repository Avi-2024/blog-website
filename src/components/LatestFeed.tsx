import Link from 'next/link';
import Image from 'next/image';
import {Pagination} from './Pagination';
import {categoriesOf,cover,getAllPosts,postPath,type WPPost} from '@/lib/content';
import {publishedDate,stripHtml} from '@/lib/editorial';
import css from './HomeFeed.module.css';

function Story({post,kind}:{post:WPPost;kind:'lead'|'brief'|'tile'}){
  const title=stripHtml(post.title.rendered);
  const image=cover(post);
  const href=postPath(post);
  const category=categoriesOf(post)[0];
  const sizes=kind==='lead'?'(max-width: 960px) 96vw, (max-width: 1348px) 53vw, 700px':kind==='brief'?'(max-width: 650px) 31vw, 210px':'(max-width: 650px) 96vw, (max-width: 960px) 47vw, 410px';
  return <article className={css[kind]} style={kind==='brief'&&!image?{display:'block'}:undefined}>
    {image&&<Link className={css.picture} href={href} tabIndex={-1} aria-hidden="true">
      <Image src={image.url} alt={image.alt} width={1280} height={720} sizes={sizes} preload={kind==='lead'}/>
    </Link>}
    <div>
      <div className={css.meta}>
        {category&&<Link href={'/category/'+category.slug+'/'}>{stripHtml(category.name)}</Link>}
        <time dateTime={post.date_gmt+'Z'}>{publishedDate(post.date)}</time>
      </div>
      <h2><Link href={href}>{title}</Link></h2>
      {kind==='lead'&&post.excerpt.rendered&&<p>{stripHtml(post.excerpt.rendered)}</p>}
    </div>
  </article>;
}

function Research(){
  const samples=[{label:'JPEG',bytes:3745,color:'#a7baff'},{label:'WebP',bytes:1250,color:'#69e2fb'},{label:'AVIF',bytes:556,color:'#ffdb76'}];
  return <Link className={css.study} href="/image-compression-benchmark/">
    <span className={css.kicker}>Lab results · 300 tests</span>
    <h2>JPEG vs WebP vs AVIF</h2>
    <p>Median file size for 25 synthetic bar charts at quality 80</p>
    {samples.map(s=><div className={css.row} key={s.label}>
      <span>{s.label}</span><i aria-hidden="true" style={{width:100*s.bytes/3745+'%',background:s.color}}/><b>{s.bytes.toLocaleString('en-US')} B</b>
    </div>)}
    <span className={css.action}>See all four image types and download data →</span>
  </Link>;
}

export async function LatestFeed({title='Latest ToolValueLab articles'}:{title?:string}){
  const posts=await getAllPosts();
  return <div className={'container '+css.home}>
    <div className={css.intro}>
      <h1>{title==='Latest ToolValueLab articles'?'Software reviews and comparisons':title}</h1>
      <form className={css.search} role="search" aria-label="Find a guide" action="/search/">
        <input aria-label="Search guides" name="s" type="search" placeholder="Search tools and reviews" maxLength={100} required/>
        <button type="submit" aria-label="Search guides"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg></button>
      </form>
    </div>
    <div className={css.front} style={!posts.length?{display:'block'}:undefined}>
      {posts[0]&&<Story post={posts[0]} kind="lead"/>}
      <div className={css.rail}>
        {posts.slice(1,3).map(post=><Story key={post.id} post={post} kind="brief"/>)}
        <Research/>
      </div>
    </div>
    <div className={css.sectionTitle}><h2>More guides</h2><Link href="/stories/">Browse Web Stories →</Link></div>
    <div className={css.grid}>
      {posts.slice(3,8).map(post=><Story key={post.id} post={post} kind="tile"/>)}
      <aside className={css.tools} aria-label="Free image tools">
        <h2>Free image tools</h2>
        {[['Compress to a KB limit','compress-image/'],['Resize a photo','resize-image/'],['Prepare a signature','signature-resizer/'],['Remove location data','remove-exif/'],['All image tools','']].map(([label,path])=><a key={label} href={'https://images.toolvaluelab.com/'+path}>{label}<span aria-hidden="true">→</span></a>)}
      </aside>
    </div>
    <Pagination current={1} hasNext={posts.length>8} total={Math.ceil(posts.length/8)}/>
  </div>;
}
