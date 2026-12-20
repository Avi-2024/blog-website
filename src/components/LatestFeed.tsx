import Link from 'next/link';
import {ArticleCard} from './ArticleCard';
import {Sidebar} from './Sidebar';
import {Pagination} from './Pagination';
import {getAllPosts} from '@/lib/content';
import {NAV_ITEMS} from '@/lib/site';

export async function LatestFeed({title='Latest ToolValueLab articles'}:{title?:string}){
  const posts=await getAllPosts();
  return <div className="container content-layout">
    <div>
      <section className="home-hero" aria-labelledby="home-title">
        <p className="home-hero-eyebrow">AI TOOLS · SAAS · BUSINESS SOFTWARE</p>
        <h1 id="home-title">{title==='Latest ToolValueLab articles'?'Find tools worth your time and money.':title}</h1>
        <p>Compare AI tools and business software by the tasks you need to complete, the features included in each plan and the total cost for your team.</p>
        <nav className="home-topic-links" aria-label="Browse topics">{NAV_ITEMS.slice(1).map(item=><Link href={item.href} key={item.href}>{item.label}</Link>)}<Link href="/stories/">Web Stories</Link><a href="https://images.toolvaluelab.com/">Free image tools</a></nav>
      </section>
      <aside aria-label="Featured research" style={{background:'linear-gradient(115deg,#101e50,#42338e)',padding:'clamp(20px,4vw,36px)',borderRadius:14,color:'#fff',margin:'24px 0'}}>
        <strong style={{color:'#8ceafe',letterSpacing:1,fontSize:13}}>RESEARCH · 300 ENCODING TESTS</strong>
        <h2 style={{fontSize:'clamp(23px,3vw,32px)',lineHeight:1.2,margin:'12px 0',color:'white'}}><Link style={{color:'inherit'}} href="/image-compression-benchmark/">JPEG vs WebP vs AVIF on 100 synthetic images</Link></h2>
        <p style={{color:'#eef1ff'}}>See which format made the smallest charts, gradients, grids and textures.</p>
        <Link style={{color:'#ffdb76',display:'inline-block',marginTop:14,fontWeight:700}} href="/image-compression-benchmark/">Read the study and download the data →</Link>
      </aside>
      <h2 className="home-section-heading">Latest guides and comparisons</h2>
      {posts.length===0&&<p className="cms-empty-public">Our first in-depth guides are being prepared. Explore the topics above, and check back for new articles.</p>}
      {posts.slice(0,8).map((p,i)=><ArticleCard key={p.id} post={p} priority={i===0}/>)}
      <Pagination current={1} hasNext={posts.length>8} total={Math.ceil(posts.length/8)}/>
    </div>
    <Sidebar/>
  </div>;
}
