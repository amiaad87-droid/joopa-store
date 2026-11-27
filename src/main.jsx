import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { ShoppingBag, Search, Heart, Instagram, LockKeyhole, Plus, Pencil, Trash2, LogOut, ArrowUpLeft, Sparkles, Package, AlertCircle, X } from 'lucide-react';
import './style.css';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
const money = n => new Intl.NumberFormat('fa-IR').format(Number(n || 0)) + ' تومان';

const samples = [
  { id:'sample-1', name:'جوراب توت‌فرنگی', description:'یک طرح شیرین و رنگی برای استایل روزمره', price:89000, category:'فانتزی', image_url:'' },
  { id:'sample-2', name:'جوراب رنگین‌کمان', description:'شاد و پرانرژی، مناسب هر روز', price:95000, category:'رنگارنگ', image_url:'' },
  { id:'sample-3', name:'جوراب گربه‌ای', description:'برای دوست‌داران طرح‌های بامزه', price:99000, category:'فانتزی', image_url:'' }
];

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [configMissing] = useState(!supabase);
  const [query, setQuery] = useState('');
  const [adminOpen, setAdminOpen] = useState(false);
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  async function loadProducts() {
    if (!supabase) { setProducts(samples); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase.from('products').select('*').eq('is_active', true).order('created_at', { ascending: false });
    if (error) setNotice('دریافت محصولات با خطا روبه‌رو شد: ' + error.message);
    setProducts(data || []);
    setLoading(false);
  }

  useEffect(() => {
    loadProducts();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    async function checkAdmin() {
      if (!supabase || !session?.user) { setIsAdmin(false); return; }
      const { data, error } = await supabase.from('admins').select('user_id').eq('user_id', session.user.id).maybeSingle();
      setIsAdmin(!error && !!data);
    }
    checkAdmin();
  }, [session]);

  const visible = useMemo(() => products.filter(p => `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(query.toLowerCase())), [products, query]);

  async function saveProduct(form) {
    if (!supabase || !isAdmin) return;
    setBusy(true);
    const payload = { name: form.name.trim(), description: form.description.trim(), price: Number(form.price), image_url: form.image_url.trim(), category: form.category.trim() || 'فانتزی', is_active: true };
    const result = editing?.id
      ? await supabase.from('products').update(payload).eq('id', editing.id)
      : await supabase.from('products').insert(payload);
    setBusy(false);
    if (result.error) { setNotice('ذخیره انجام نشد: ' + result.error.message); return; }
    setEditing(null);
    setNotice('محصول با موفقیت ذخیره شد.');
    await loadProducts();
  }

  async function deleteProduct(id) {
    if (!supabase || !isAdmin || !confirm('این محصول حذف شود؟')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) setNotice('حذف انجام نشد: ' + error.message);
    else { setNotice('محصول حذف شد.'); loadProducts(); }
  }

  async function signIn(email, password) {
    if (!supabase) return;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setNotice('ورود ناموفق بود؛ ایمیل و رمز عبور را بررسی کنید.');
    else setNotice('وارد شدید؛ در حال بررسی دسترسی مدیر...');
  }

  async function signOut() {
    await supabase?.auth.signOut();
    setIsAdmin(false);
    setNotice('از پنل خارج شدید.');
  }

  return <div className="app">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">ج</span><span>ژوپا<small>دنیای جوراب‌های شاد</small></span></a>
      <nav><a href="#products">محصولات</a><a href="#about">درباره ژوپا</a><a href="#contact">ارتباط با ما</a></nav>
      <div className="header-actions">
        <button className="icon-btn" aria-label="پنل مدیریت" onClick={() => setAdminOpen(true)}><LockKeyhole size={19}/></button>
        <a className="bag-btn" href="#products"><ShoppingBag size={18}/> دیدن محصولات</a>
      </div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles size={16}/> هر قدم، یک لبخند</span>
          <h1>حال خوب از<br/><em>نوک انگشتات</em><br/>شروع می‌شه!</h1>
          <p>با جوراب‌های رنگی و خاص ژوپا، به استایلت رنگ و حال تازه بده.</p>
          <a className="primary-btn" href="#products">دیدن جوراب‌ها <ArrowUpLeft size={18}/></a>
          <div className="hero-note"><span className="dots">● ● ●</span> طرح‌های خاص برای آدم‌های خاص</div>
        </div>
        <div className="hero-art">
          <div className="sun"></div><div className="hero-sticker sticker-one">رنگی‌رنگی!</div><div className="hero-sticker sticker-two">♡</div>
          <div className="sock sock-a">🧦</div><div className="sock sock-b">🧦</div>
          <div className="hero-caption">یکم رنگ<br/>به روزت اضافه کن</div>
        </div>
      </section>

      <section className="benefits">
        <div><span>🌈</span><b>طرح‌های بامزه</b><small>برای سلیقه‌های متفاوت</small></div>
        <div><span>🎁</span><b>هدیه‌ای دوست‌داشتنی</b><small>برای خودت و عزیزات</small></div>
        <div><span>💛</span><b>انتخاب با عشق</b><small>جزئیات کوچک، حس خوب بزرگ</small></div>
      </section>

      <section className="products-section" id="products">
        <div className="section-heading">
          <div><span className="eyebrow">منتخب ژوپا</span><h2>جوراب‌های دوست‌داشتنی</h2><p>یکی رو انتخاب کن و روزتو رنگی‌تر کن.</p></div>
          <label className="search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="جست‌وجوی جوراب..."/></label>
        </div>
        {configMissing && <div className="notice"><AlertCircle size={18}/> این نسخه در حالت پیش‌نمایش است. برای ذخیره دائمی و پنل واقعی، اتصال Supabase باید تنظیم شود.</div>}
        {notice && <div className="notice"><AlertCircle size={18}/>{notice}<button onClick={()=>setNotice('')}><X size={16}/></button></div>}
        {loading ? <p className="center">در حال دریافت محصولات...</p> : visible.length ? <div className="product-grid">
          {visible.map((p,i)=><article className="product-card" key={p.id}>
            <div className={`product-image tone-${i%4}`}>
              {p.image_url ? <img src={p.image_url} alt={p.name} onError={e=>{e.currentTarget.style.display='none'}}/> : <span className="sock-emoji">🧦</span>}
              <span className="category">{p.category || 'فانتزی'}</span>
              <button className="heart" aria-label="علاقه‌مندی"><Heart size={18}/></button>
            </div>
            <div className="product-info"><h3>{p.name}</h3><p>{p.description}</p><div className="product-bottom"><b>{money(p.price)}</b>{isAdmin && <span className="admin-mini"><button onClick={()=>setEditing(p)} aria-label="ویرایش"><Pencil size={15}/></button><button onClick={()=>deleteProduct(p.id)} aria-label="حذف"><Trash2 size={15}/></button></span>}</div></div>
          </article>)}
        </div> : <p className="center">محصولی پیدا نشد.</p>}
      </section>

      <section className="about" id="about"><div className="about-icon">🧦</div><div><span className="eyebrow">قصه ژوپا</span><h2>جزئیات کوچیک، حال خوب بزرگ</h2><p>ژوپا برای اون لحظه‌های کوچیکیه که با یک انتخاب رنگی، روزت قشنگ‌تر می‌شه. اینجا قراره جوراب فقط یک لباس نباشه؛ یک تکه از حال خوبت باشه.</p></div></section>
    </main>

    <footer id="contact">
      <a className="brand" href="#"><span className="brand-mark">ج</span><span>ژوپا<small>دنیای جوراب‌های شاد</small></span></a>
      <span>با عشق، برای قدم‌های رنگی‌تر 💛</span>
      <a href="https://instagram.com/" target="_blank" rel="noreferrer"><Instagram size={18}/> اینستاگرام</a>
    </footer>

    {adminOpen && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setAdminOpen(false)}}>
      <section className="admin-modal">
        <button className="modal-close" onClick={()=>setAdminOpen(false)}><X/></button>
        {!session ? <LoginForm onLogin={signIn} configured={!supabase}/> : !isAdmin ?
          <div className="login-form"><div className="admin-icon"><LockKeyhole/></div><h2>حساب شما مدیر نیست</h2><p>برای دسترسی، شناسه کاربری شما باید در جدول admins ثبت شده باشد.</p><button className="primary-btn full" onClick={signOut}>خروج از حساب</button></div> :
          <div className="admin-panel">
            <div className="admin-head"><div><span className="eyebrow">مدیریت فروشگاه</span><h2>پنل ژوپا</h2></div><button className="icon-btn" onClick={signOut} title="خروج"><LogOut/></button></div>
            <div className="admin-summary"><Package/><div><b>{products.length}</b><small>محصول فعال</small></div></div>
            <button className="primary-btn full" onClick={()=>setEditing({name:'',description:'',price:'',image_url:'',category:'فانتزی'})}><Plus size={18}/> افزودن محصول جدید</button>
            <div className="admin-list">{products.map(p=><div key={p.id}><span>{p.name}</span><span>{money(p.price)}</span><button onClick={()=>setEditing(p)}><Pencil size={15}/></button></div>)}</div>
          </div>}
      </section>
    </div>}

    {editing && <ProductEditor product={editing} busy={busy} onClose={()=>setEditing(null)} onSave={saveProduct}/>}
  </div>;
}

function LoginForm({onLogin, configured}) {
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  return <form className="login-form" onSubmit={e=>{e.preventDefault();onLogin(email,password)}}>
    <div className="admin-icon"><LockKeyhole/></div><span className="eyebrow">ورود امن مدیر</span><h2>خوش برگشتی!</h2><p>برای مدیریت محصولات ژوپا وارد شو.</p>
    {configured && <div className="notice">ابتدا اتصال Supabase را طبق فایل راهنما تنظیم کنید.</div>}
    <label>ایمیل مدیر<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@example.com"/></label>
    <label>رمز عبور<input type="password" required minLength="8" value={password} onChange={e=>setPassword(e.target.value)} placeholder="رمز عبور"/></label>
    <button className="primary-btn full" disabled={configured}>ورود به پنل</button>
    <small className="security-note">ورود با احراز هویت Supabase انجام می‌شود؛ رمز در سایت ذخیره نمی‌شود.</small>
  </form>;
}

function ProductEditor({product,busy,onClose,onSave}) {
  const [form,setForm]=useState({name:product.name||'',description:product.description||'',price:product.price||'',image_url:product.image_url||'',category:product.category||'فانتزی'});
  const change=(k,v)=>setForm(old=>({...old,[k]:v}));
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
    <form className="editor-modal" onSubmit={e=>{e.preventDefault();onSave(form)}}>
      <div className="admin-head"><h2>{product.id?'ویرایش محصول':'محصول جدید'}</h2><button type="button" className="icon-btn" onClick={onClose}><X/></button></div>
      <label>نام محصول<input required value={form.name} onChange={e=>change('name',e.target.value)}/></label>
      <label>توضیحات<textarea value={form.description} onChange={e=>change('description',e.target.value)} rows="3"/></label>
      <label>قیمت به تومان<input required type="number" min="0" value={form.price} onChange={e=>change('price',e.target.value)}/></label>
      <label>لینک تصویر<input type="url" value={form.image_url} onChange={e=>change('image_url',e.target.value)} placeholder="https://..."/></label>
      <label>دسته‌بندی<input value={form.category} onChange={e=>change('category',e.target.value)}/></label>
      <button className="primary-btn full" disabled={busy}>{busy?'در حال ذخیره...':'ذخیره محصول'}</button>
    </form>
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
