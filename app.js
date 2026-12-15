// ==========================================
// 1. إعداد الاتصال بـ Supabase
// ==========================================
const SB_URL = 'https://kckfrhfkzuevxlooxdqy.supabase.co';
const SB_KEY = 'sb_publishable_LwZh7u2RrMEMQn2EvRkLww_-r-pAlFC';
const sb = supabase.createClient(SB_URL, SB_KEY);


let siteData = {
    titleMain: "أبو ياسر للمقاولات",
    titleSub: "دهانات • ديكور • ترميم • تشطيب",
    heroDesc: "ننفذ كافة أعمال التشطيبات الداخلية والخارجية، الدهانات الحديثة، الجبس بورد، وترميم المباني بأعلى معايير الدقة والجودة.",
    heroImg: "hero.jpg",
    phone: "966559462521",
    address: "المملكة العربية السعودية",
    sections: [],
    materials: [],
    works: [],
    workImages: []
};

// ==========================================
// 2. جلب البيانات من قاعدة البيانات
// ==========================================
async function loadFromDB() {
    try {
        const [setRes, secsRes, matsRes, wrksRes, wImgsRes] = await Promise.all([
            sb.from('settings').select('*').limit(1),
            sb.from('sections').select('*').order('id'),
            sb.from('materials').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
            sb.from('works').select('*').order('sort_order', { ascending: true }).order('id', { ascending: false }),
            sb.from('work_images').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true })

        ]);

        if (setRes.data && setRes.data.length > 0) {
            const s = setRes.data[0];
            if (s.company_name) siteData.titleMain = s.company_name;
            if (s.subtitle) siteData.titleSub = s.subtitle;
            if (s.hero_desc) siteData.heroDesc = s.hero_desc;
            if (s.hero_image) siteData.heroImg = s.hero_image;
            if (s.whatsapp) siteData.phone = s.whatsapp;
            if (s.location) siteData.address = s.location;
        }
        if (secsRes.data) siteData.sections = secsRes.data;
        if (matsRes.data) siteData.materials = matsRes.data;
        if (wrksRes.data) siteData.works = wrksRes.data;
        if (wImgsRes.data) siteData.workImages = wImgsRes.data;

        renderSite();

        if (document.getElementById('adminDashboard') && document.getElementById('adminDashboard').style.display !== 'none') {
            loadAdminFields();
        }
    } catch (err) {
        console.error("خطأ في جلب البيانات:", err);
    }
}


// ==========================================
// 3. عرض البيانات في الصفحات المفتوحة
// ==========================================
function renderSite() {
    const logoEl = document.getElementById('displayLogo') || document.getElementById('displaylogo');
    if (logoEl) logoEl.innerHTML = `${siteData.titleMain}<span>${siteData.titleSub}</span>`;

    const waFloat = document.getElementById('whatsappFloat');
    if (waFloat) waFloat.href = `https://wa.me/+966559462521`;

    const heroTitle = document.getElementById('displayHeroTitle');
    if (heroTitle) heroTitle.innerHTML = `${siteData.titleMain}<span>${siteData.titleSub}</span>`;

    const heroDesc = document.getElementById('displayHeroDesc');
    if (heroDesc) heroDesc.innerText = siteData.heroDesc;

    const homeSec = document.getElementById('home');
    if (homeSec) homeSec.style.backgroundImage = `linear-gradient(rgba(30,58,138,0.52), rgba(15,23,42,0.55)), url('${siteData.heroImg}')`;

    if (document.getElementById('displayAddress')) document.getElementById('displayAddress').innerText = siteData.address;
    if (document.getElementById('displayPhone')) document.getElementById('displayPhone').innerText = "+" + siteData.phone;

    let secHTML = '', selHTML = '';
    siteData.sections.forEach(s => {
        const imgTag = s.image_url 
            ? `<img src="${s.image_url}" style="width:100%;height:160px;object-fit:cover;border-radius:8px;margin-bottom:12px;">` 
            : `<div class="service-icon">${s.icon || '🏗️'}</div>`;
        
        secHTML += `
            <div class="service-card" onclick="goToSection('${encodeURIComponent(s.title)}')" style="cursor:pointer;">
                ${imgTag}
                <h3>${s.title}</h3>
                <p>${s.description || ''}</p>
                <span style="display:inline-block;margin-top:12px;color:var(--primary);font-weight:bold;font-size:0.9rem;">عرض التفاصيل  ⬅</span>
            </div>`;
        selHTML += `<option value="${s.title}">${s.title}</option>`;
    });

    if (document.getElementById('servicesContainer')) document.getElementById('servicesContainer').innerHTML = secHTML;
    if (document.getElementById('contactServiceSelect')) document.getElementById('contactServiceSelect').innerHTML = selHTML;
        if (document.getElementById('contactServiceSelect')) document.getElementById('contactServiceSelect').innerHTML = selHTML;
    
    if (document.getElementById('matCat')) {
        let workOptions = '';
        siteData.works.forEach(w => {
            workOptions += `<option value="${w.title}">${w.title}</option>`;
        });
        document.getElementById('matCat').innerHTML = `
            <optgroup label="أقسام خدماتنا">${selHTML}</optgroup>
            <optgroup label="من أعمالنا">${workOptions}</optgroup>
        `;
    }

    let workHTML = '';
    const isHomePage = document.body.dataset.page === 'home';
    const worksToShow = isHomePage ? siteData.works.slice(0, 3) : siteData.works;

    worksToShow.forEach(w => {
        workHTML += `
            <div class="portfolio-item" onclick="goToWork(${w.id})" style="cursor:pointer;">
                <img src="${w.image_url || 'hero.jpg'}" alt="${w.title}">
                <div class="portfolio-overlay">
                    <h4>${w.title}</h4>
                    <p style="color:#111820; font-size:0.95rem; margin-top:4px; text-shadow:none;">${w.description || ''}</p>
                </div>
            </div>`;
    });
    if (document.getElementById('portfolioContainer')) document.getElementById('portfolioContainer').innerHTML = workHTML;

    handleUrlParameters();
}

// ==========================================
// 4. التنقل بين الصفحات وعرض التفاصيل
// ==========================================
function goToSection(encodedTitle) {
    if (window.location.pathname.includes('services.html')) {
        openSectionView(decodeURIComponent(encodedTitle));
    } else {
        window.location.href = `services.html?sec=${encodedTitle}`;
    }
}

function goToWork(workId) {
    window.location.href = `work-details.html?work=${workId}`;
}


function handleUrlParameters() {
    const params = new URLSearchParams(window.location.search);
    const secParam = params.get('sec');
    const workParam = params.get('work');

    if (secParam && document.getElementById('sectionDetailsView')) {
        openSectionView(decodeURIComponent(secParam));
    }
    if (workParam && document.getElementById('workDetailsView')) {
        openWorkView(parseInt(workParam));
    }
}

function openSectionView(secTitle) {
    const sec = siteData.sections.find(s => s.title === secTitle);
    const listContainer = document.getElementById('servicesListView');
    const detailsContainer = document.getElementById('sectionDetailsView');
    if (!detailsContainer) return;

    document.getElementById('secPageTitle').innerText = secTitle;
    document.getElementById('secPageDesc').innerText = sec ? (sec.description || '') : '';

    // عرض النص التفصيلي الداخلي للقسم إن وجد
    const detailsBox = document.getElementById('secPageDetailsBox');
    if (detailsBox) {
        if (sec && sec.details_text && sec.details_text.trim() !== '') {
            detailsBox.innerText = sec.details_text;
            detailsBox.style.display = 'block';
        } else {
            detailsBox.style.display = 'none';
        }
    }

    const filtered = siteData.materials.filter(m => m.category === secTitle);
    let html = '';
    if (filtered.length === 0 && (!sec || !sec.details_text)) {
        html = '<p style="text-align:center;grid-column:1/-1;color:#666;padding:30px;">لا توجد تفاصيل مضافة في هذا القسم حالياً.</p>';
    } else {
        filtered.forEach(m => {
            const hasImage = m.image_url && m.image_url.trim() !== '' && m.image_url !== 'hero.jpg';
            
            if (!hasImage) {
                // بطاقة نص داخلي فقط بدون صورة
                html += `
                    <div class="box-white" style="grid-column: 1 / -1; line-height: 1.8; border-right: 4px solid var(--accent);">
                        ${m.name ? `<h4 style="color:var(--primary); margin-bottom:8px; font-size:1.3rem;">${m.name}</h4>` : ''}
                        <p style="color:#333; font-size:1.05rem; white-space:pre-line;">${m.description || ''}</p>
                    </div>`;
            } else {
                // بطاقة صورة نظيفة مع ظهور النص تحتها وليس فوقها
                html += `
                    <div class="service-card" onclick="openImagePreview('${m.image_url}', '${m.name || secTitle}', '${(m.description || '').replace(/'/g, "\\'")}')" style="cursor:pointer; padding:0; overflow:hidden; text-align:right;">
                        <img src="${m.image_url}" alt="${m.name || secTitle}" style="width:100%; height:260px; object-fit:cover; display:block;">
                        ${(m.name || m.description) ? `
                        <div style="padding:15px;">
                            ${m.name ? `<h4 style="color:var(--primary); margin-bottom:6px; font-size:1.2rem;">${m.name}</h4>` : ''}
                            ${m.description ? `<p style="color:#444; font-size:0.98rem; line-height:1.6;">${m.description}</p>` : ''}
                        </div>` : ''}
                    </div>`;
            }
        });
    }
    document.getElementById('secPageMaterials').innerHTML = html;

    if (listContainer) listContainer.style.display = 'none';
    detailsContainer.style.display = 'block';
    window.scrollTo(0, 0);
}


function closeSectionView() {
    const listContainer = document.getElementById('servicesListView');
    const detailsContainer = document.getElementById('sectionDetailsView');
    if (detailsContainer) detailsContainer.style.display = 'none';
    if (listContainer) listContainer.style.display = 'block';
    window.history.replaceState({}, '', 'services.html');
}

function openWorkView(workId) {
    const w = siteData.works.find(item => item.id === workId);
    const detailsContainer = document.getElementById('workDetailsView');
    if (!w || !detailsContainer) return;

    document.title = `${w.title} | أبو ياسر للمقاولات`;

    document.getElementById('workPageImg').src = w.image_url || 'hero.jpg';
    if (document.getElementById('workPageCat')) document.getElementById('workPageCat').innerText = w.category || 'أعمالنا';
    document.getElementById('workPageTitle').innerText = w.title;
    document.getElementById('workPageDesc').innerText = w.description || '';
    document.getElementById('workPageWa').href = `https://wa.me/+966559462521/?text=${encodeURIComponent('السلام عليكم، أرغب في الاستفسار عن هذا العمل: ' + w.title)}`;

        const extraImgs = siteData.workImages.filter(img => img.work_id === w.id);
    const workMaterials = siteData.materials.filter(m => m.category === w.title);
    let galHTML = '';

    // عرض الصور الإضافية المرفوعة للعمل
    extraImgs.forEach(item => {
        galHTML += `
            <div class="portfolio-item" onclick="openImagePreview('${item.image_url}', '${w.title}', '${item.caption || ''}')" style="cursor:pointer;">
                <img src="${item.image_url}" alt="${item.caption || w.title}">
                <div class="portfolio-overlay">
                    <p style="color:#111820;font-weight:bold;text-shadow:none;">${item.caption || ''}</p>
                </div>
            </div>`;
    });

    // عرض المواد أو النصوص المضافة من تبويب المواد والتابعة لهذا العمل
    workMaterials.forEach(m => {
        const hasImage = m.image_url && m.image_url.trim() !== '' && m.image_url !== 'hero.jpg';
        if (!hasImage) {
            galHTML += `
                <div class="box-white" style="grid-column: 1 / -1; line-height: 1.8; border-right: 4px solid var(--accent);">
                    ${m.name ? `<h4 style="color:var(--primary); margin-bottom:8px; font-size:1.3rem;">${m.name}</h4>` : ''}
                    <p style="color:#333; font-size:1.05rem; white-space:pre-line;">${m.description || ''}</p>
                </div>`;
        } else {
            galHTML += `
                <div class="service-card" onclick="openImagePreview('${m.image_url}', '${m.name || w.title}', '${(m.description || '').replace(/'/g, "\\'")}')" style="cursor:pointer; padding:0; overflow:hidden; text-align:right;">
                    <img src="${m.image_url}" alt="${m.name || w.title}" style="width:100%; height:260px; object-fit:cover; display:block;">
                    ${(m.name || m.description) ? `
                    <div style="padding:15px;">
                        ${m.name ? `<h4 style="color:var(--primary); margin-bottom:6px; font-size:1.2rem;">${m.name}</h4>` : ''}
                        ${m.description ? `<p style="color:#444; font-size:0.98rem; line-height:1.6;">${m.description}</p>` : ''}
                    </div>` : ''}
                </div>`;
        }
    });

    if (document.getElementById('workPageGallery')) document.getElementById('workPageGallery').innerHTML = galHTML;
}


function openImagePreview(img, title, desc) {
    const modal = document.getElementById('imagePreviewModal');
    if (!modal) return;
    document.getElementById('previewModalImg').src = img;
    document.getElementById('previewModalTitle').innerText = title;
    document.getElementById('previewModalDesc').innerText = desc;
    document.getElementById('previewModalWa').href = `https://wa.me/+966559462521/?text=${encodeURIComponent('السلام عليكم، أستفسر عن: ' + title)}`;
    modal.style.display = 'block';
}

// ==========================================
// 5. إرسال نموذج التواصل عبر واتساب وقائمة الجوال
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const quoteForm = document.getElementById('quoteForm');
    if (quoteForm) {
        quoteForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = document.getElementById('clientName').value;
            const phone = document.getElementById('clientPhone').value;
            const service = document.getElementById('contactServiceSelect').value;
            const details = document.getElementById('clientDetails').value;

            const msg = `السلام عليكم، طلب عرض سعر جديد من الموقع:\n*الاسم:* ${name}\n*الجوال:* ${phone}\n*الخدمة:* ${service}\n*التفاصيل:* ${details}`;
            window.open(`https://wa.me/+966559462521/?text=${encodeURIComponent(msg)}`, '_blank');
        });
    }
    loadFromDB();
});

function toggleMobileMenu() {
    const navUl = document.querySelector('nav ul');
    if (navUl) navUl.classList.toggle('show-menu');
}

// ==========================================
// 6. دوال لوحة التحكم المستقلة (admin.html)
// ==========================================
async function initAdminPage() {
    const { data: { session } } = await sb.auth.getSession();
    if (session) {
        document.getElementById('loginSection').style.display = 'none';
        document.getElementById('adminDashboard').style.display = 'block';
        await loadFromDB();
        loadAdminFields();
    } else {
        document.getElementById('loginSection').style.display = 'block';
        document.getElementById('adminDashboard').style.display = 'none';
    }
}

async function checkLogin() {
    const user = document.getElementById('adminUserInput').value.trim();
    const pass = document.getElementById('adminPassInput').value.trim();
    if (!user || !pass) return alert('أدخل اسم المستخدم وكلمة المرور');
    const email = user.includes('@') ? user : user + '@abuyaser.local';
    const { error } = await sb.auth.signInWithPassword({ email, password: pass });
    if (error) return alert('خطأ في الدخول: ' + error.message);
    initAdminPage();
}

async function logoutAdmin() {
    await sb.auth.signOut();
    window.location.reload();
}

function switchTab(tabId, btn) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    btn.classList.add('active');
}

function loadAdminFields() {
    if (!document.getElementById('inTitleMain')) return;
    document.getElementById('inTitleMain').value = siteData.titleMain;
    document.getElementById('inTitleSub').value = siteData.titleSub;
    document.getElementById('inHeroDesc').value = siteData.heroDesc;
    document.getElementById('inHeroImg').value = siteData.heroImg;
    document.getElementById('inPhone').value = siteData.phone;
    document.getElementById('inAddress').value = siteData.address;

    let sList = '';
    siteData.sections.forEach((s, i) => {
        sList += `<div class="admin-item"><span>${s.icon || '🏗️'} <strong>${s.title}</strong></span><div><button class="btn-edit" onclick="editSection(${i})">تعديل</button> <button class="btn-del" onclick="deleteSection(${s.id})">حذف</button></div></div>`;
    });
    document.getElementById('adminSectionsList').innerHTML = sList;

    let mList = '';
    siteData.materials.forEach((m, i) => {
        mList += `<div class="admin-item"><span><strong>${m.name}</strong> (${m.category || ''})</span><div><button class="btn-edit" onclick="editMaterial(${i})">تعديل</button> <button class="btn-del" onclick="deleteMaterial(${m.id})">حذف</button></div></div>`;
    });
    document.getElementById('adminMaterialsList').innerHTML = mList;

    let wList = '';
    siteData.works.forEach((w, i) => {
        wList += `<div class="admin-item"><span><strong>${w.title}</strong> (${w.category || ''})</span><div><button class="btn-edit" onclick="editWork(${i})">تعديل</button> <button class="btn-del" onclick="deleteWork(${w.id})">حذف</button></div></div>`;
    });
    document.getElementById('adminWorksList').innerHTML = wList;

    let wOpt = '';
    siteData.works.forEach(w => wOpt += `<option value="${w.id}">${w.title}</option>`);
    document.getElementById('selectWorkForImg').innerHTML = wOpt;
        if(document.getElementById('selectWorkForImg')) {
        document.getElementById('selectWorkForImg').innerHTML = wOpt;
        renderAdminExtraImages();
    }

}

async function uploadFile(file) {
    const fileName = Date.now() + '_' + file.name.replace(/[^a-zA-Z0-9.]/g, '_');
    const { error } = await sb.storage.from('images').upload(fileName, file);
    if (error) { alert('فشل رفع الصورة: ' + error.message); return null; }
    const { data } = sb.storage.from('images').getPublicUrl(fileName);
    return data.publicUrl;
}

async function saveGeneral() {
    const newPass = document.getElementById('inNewPass').value.trim();
    if (newPass) {
        const { error: passErr } = await sb.auth.updateUser({ password: newPass });
        if (passErr) return alert('خطأ في تغيير كلمة المرور: ' + passErr.message);
        document.getElementById('inNewPass').value = '';
    }
    const payload = {
        id: 1,
        company_name: document.getElementById('inTitleMain').value,
        subtitle: document.getElementById('inTitleSub').value,
        hero_desc: document.getElementById('inHeroDesc').value,
        hero_image: document.getElementById('inHeroImg').value,
        whatsapp: document.getElementById('inPhone').value,
        location: document.getElementById('inAddress').value
    };
    const { error } = await sb.from('settings').upsert(payload);
    if (error) return alert('خطأ في الحفظ: ' + error.message);
    alert('تم حفظ الإعدادات بنجاح!');
    await loadFromDB();
}

async function saveSection() {
    const editId = document.getElementById('secEditIndex').value;
    let imgUrl = document.getElementById('secImgUrl').value;
    const fileInput = document.getElementById('secFile');
    if (fileInput && fileInput.files.length > 0) {
        const uploaded = await uploadFile(fileInput.files.item(0));
        if (uploaded) imgUrl = uploaded;
    }
    const obj = {
        icon: document.getElementById('secIcon').value || '🏗️',
        title: document.getElementById('secTitle').value,
        description: document.getElementById('secDesc').value,
        details_text: document.getElementById('secDetailsText').value,
        image_url: imgUrl
    };
    if (!obj.title) return alert('اكتب اسم القسم');
    const res = (editId === '-1') ? await sb.from('sections').insert([obj]) : await sb.from('sections').update(obj).eq('id', editId);
    if (res.error) return alert('خطأ: ' + res.error.message);
    document.getElementById('secEditIndex').value = '-1';
    document.getElementById('secIcon').value = ''; document.getElementById('secTitle').value = ''; 
    document.getElementById('secDesc').value = ''; document.getElementById('secDetailsText').value = ''; document.getElementById('secImgUrl').value = '';
    if (fileInput) fileInput.value = '';
    alert('تم حفظ القسم!');
    await loadFromDB();
}

function editSection(i) {
    const s = siteData.sections.at(i);
    document.getElementById('secEditIndex').value = s.id;
    document.getElementById('secIcon').value = s.icon || '';
    document.getElementById('secTitle').value = s.title || '';
    document.getElementById('secDesc').value = s.description || '';
    document.getElementById('secDetailsText').value = s.details_text || '';
    document.getElementById('secImgUrl').value = s.image_url || '';
}


async function deleteSection(id) {
    if (confirm('حذف القسم؟')) { await sb.from('sections').delete().eq('id', id); await loadFromDB(); }
}

async function saveMaterial() {
    const editId = document.getElementById('matEditIndex').value;
    let imgUrl = document.getElementById('matImgUrl').value.trim();
    const fileInput = document.getElementById('matFile');
    if (fileInput && fileInput.files.length > 0) {
        const uploaded = await uploadFile(fileInput.files.item(0));
        if (uploaded) imgUrl = uploaded;
    }
    const nameVal = document.getElementById('matName').value.trim();
    const descVal = document.getElementById('matDesc').value.trim();

    if (!nameVal && !descVal && !imgUrl) return alert('اكتب نصاً أو أضف صورة على الأقل');

    const obj = {
        name: nameVal,
        category: document.getElementById('matCat').value || 'عام',
        image_url: imgUrl, // لم نعد نضع hero.jpg كصورة افتراضية لكي يسمح بالنص فقط
        description: descVal,
        sort_order: parseInt(document.getElementById('matOrder').value) || 1
    };
    const res = (editId === '-1') ? await sb.from('materials').insert([obj]) : await sb.from('materials').update(obj).eq('id', editId);
    if (res.error) return alert('خطأ: ' + res.error.message);
    document.getElementById('matEditIndex').value = '-1';
    document.getElementById('matName').value = ''; document.getElementById('matImgUrl').value = ''; document.getElementById('matDesc').value = ''; document.getElementById('matOrder').value = '1';
    if (fileInput) fileInput.value = '';
    alert('تم الحفظ بنجاح!');
    await loadFromDB();
}


function editMaterial(i) {
    const m = siteData.materials[i];
    document.getElementById('matEditIndex').value = m.id;
    document.getElementById('matName').value = m.name || '';
    document.getElementById('matCat').value = m.category || '';
    document.getElementById('matImgUrl').value = m.image_url || '';
    document.getElementById('matDesc').value = m.description || '';
    document.getElementById('matOrder').value = m.sort_order || 1;
}

async function deleteMaterial(id) {
    if (confirm('حذف المادة؟')) {
        await sb.from('materials').delete().eq('id', id);
        await loadFromDB();
    }
}

async function saveWork() {
    const editId = document.getElementById('workEditIndex').value;
    let imgUrl = document.getElementById('workImgUrl').value;
    const fileInput = document.getElementById('workFile');
    if (fileInput && fileInput.files.length > 0) {
        const uploaded = await uploadFile(fileInput.files.item(0));
        if (uploaded) imgUrl = uploaded;
    }
        const obj = {
        title: document.getElementById('workTitle').value,
        category: document.getElementById('workCat').value || 'عام',
        image_url: imgUrl || 'hero.jpg',
        description: document.getElementById('workDesc').value,
        sort_order: parseInt(document.getElementById('workOrder').value) || 1
    };

    if (!obj.title) return alert('اكتب عنوان العمل');
    const res = (editId === '-1') 
        ? await sb.from('works').insert([obj]) 
        : await sb.from('works').update(obj).eq('id', editId);
    if (res.error) return alert('خطأ: ' + res.error.message);
    document.getElementById('workEditIndex').value = '-1';
    document.getElementById('workTitle').value = '';
    document.getElementById('workCat').value = '';
    document.getElementById('workImgUrl').value = '';
    document.getElementById('workDesc').value = '';
    if (fileInput) fileInput.value = '';
    alert('تم حفظ العمل!');
    await loadFromDB();
}

function editWork(i) {
    const w = siteData.works.at(i);
    document.getElementById('workEditIndex').value = w.id;
    document.getElementById('workTitle').value = w.title || '';
    document.getElementById('workCat').value = w.category || '';
    document.getElementById('workImgUrl').value = w.image_url || '';
    document.getElementById('workDesc').value = w.description || '';
    document.getElementById('workOrder').value = w.sort_order || 1;

}

async function deleteWork(id) {
    if (confirm('حذف هذا العمل؟')) {
        await sb.from('works').delete().eq('id', id);
        await loadFromDB();
       } 
    } 

async function addExtraWorkImage() {
    const workId = document.getElementById('selectWorkForImg').value;
    const fileInput = document.getElementById('extraWorkFile');
    const caption = document.getElementById('extraWorkCaption').value;
    const sortOrder = parseInt(document.getElementById('extraWorkOrder').value) || 1;

    if (!workId || fileInput.files.length === 0) return alert('اختر العمل والصورة أولاً');
    const url = await uploadFile(fileInput.files.item(0));
    if (!url) return;

    const res = await sb.from('work_images').insert([{ work_id: parseInt(workId), image_url: url, caption: caption, sort_order: sortOrder }]);
    if (res.error) return alert('خطأ: ' + res.error.message);

    fileInput.value = '';
    document.getElementById('extraWorkCaption').value = '';
    document.getElementById('extraWorkOrder').value = '1';
    alert('تمت إضافة الصورة داخل العمل بنجاح!');
    await loadFromDB();
}

function renderAdminExtraImages() {
    const container = document.getElementById('adminExtraImagesList');
    const workId = parseInt(document.getElementById('selectWorkForImg').value);
    if (!container || !workId) return;

    const imgs = siteData.workImages.filter(img => img.work_id === workId);
    if (imgs.length === 0) {
        container.innerHTML = '<p style="color:#666; font-size:0.9rem;">لا توجد صور إضافية لهذا العمل.</p>';
        return;
    }

    let html = '<h5 style="margin-bottom:8px; color:var(--primary);">ترتيب الصور الداخلية لهذا العمل:</h5>';
    imgs.forEach(img => {
        html += `
            <div class="admin-item">
                <div style="display:flex; align-items:center; gap:10px;">
                    <img src="${img.image_url}" style="width:50px; height:50px; object-fit:cover; border-radius:6px;">
                    <span>${img.caption || 'بدون وصف'}</span>
                </div>
                <div style="display:flex; align-items:center; gap:6px;">
                    <label style="font-size:0.85rem;">الترتيب:</label>
                    <input type="number" value="${img.sort_order || 1}" onchange="updateExtraImgOrder(${img.id}, this.value)" style="width:60px; padding:4px; text-align:center;">
                    <button class="btn-del" onclick="deleteExtraImg(${img.id})">حذف</button>
                </div>
            </div>`;
    });
    container.innerHTML = html;
}

async function updateExtraImgOrder(imgId, newOrder) {
    const { error } = await sb.from('work_images').update({ sort_order: parseInt(newOrder) || 1 }).eq('id', imgId);
    if (error) return alert('خطأ في تحديث الترتيب: ' + error.message);
    await loadFromDB();
}

async function deleteExtraImg(imgId) {
    if (confirm('حذف هذه الصورة؟')) {
        await sb.from('work_images').delete().eq('id', imgId);
        await loadFromDB();
    }
}
