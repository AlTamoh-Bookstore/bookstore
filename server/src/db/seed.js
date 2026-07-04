import bcrypt from 'bcryptjs';
import { db, initSchema } from './connection.js';

// Ported verbatim from the original Claude Design prototype
// (maktabat-tumouh.dc.html -> INITIAL_BOOKS) so the migrated app starts
// from the same catalog.
const INITIAL_BOOKS = [
  { title: 'ظلال المدينة', author: 'أحمد الفارس', category: 'روايات', price: 68, stock: 24, description: 'رواية تتتبع حياة شاب يبحث عن هويته بين أزقة مدينة قديمة تتغير من حوله بسرعة لا ترحم.' },
  { title: 'على حافة الشتاء', author: 'سلمى النور', category: 'روايات', price: 75, stock: 12, description: 'قصة عائلة تواجه فقداناً مفاجئاً، وتعيد اكتشاف معنى الانتماء في أوقات الشدة.' },
  { title: 'حكاية بلا نهاية', author: 'يوسف الدرة', category: 'روايات', price: 59, stock: 30, description: 'رحلة متشابكة الفصول بين الماضي والحاضر، تكشف أسراراً ظلت مطوية لعقود.' },
  { title: 'أوراق الخريف', author: 'هدى الشامي', category: 'أدب', price: 48, stock: 18, description: 'مجموعة نصوص أدبية قصيرة تتأمل التحولات الإنسانية بلغة شفافة وهادئة.' },
  { title: 'رسائل إلى الغريب', author: 'طارق العون', category: 'أدب', price: 55, stock: 9, description: 'رسائل متخيلة بين كاتب ومجهول، تناقش الغربة والانتماء والذاكرة.' },
  { title: 'ديوان الصمت', author: 'ريم الصالح', category: 'أدب', price: 62, stock: 15, description: 'ديوان شعري يتناول علاقة الإنسان بالصمت كلغة موازية للكلام.' },
  { title: 'طريق الحضارات', author: 'أحمد الفارس', category: 'تاريخ', price: 95, stock: 20, description: 'قراءة موجزة لتطور الحضارات الكبرى وتأثيرها المتبادل عبر العصور.' },
  { title: 'سجل الأزمنة', author: 'هدى الشامي', category: 'تاريخ', price: 88, stock: 6, description: 'توثيق تاريخي لأحداث مفصلية شكّلت ملامح المنطقة على مدى قرون.' },
  { title: 'ذاكرة الشرق', author: 'يوسف الدرة', category: 'تاريخ', price: 79, stock: 17, description: 'استكشاف لإرث المدن الشرقية العريقة وحكاياتها المنسية.' },
];

function seed() {
  initSchema();

  const bookCount = db.prepare('SELECT COUNT(*) AS n FROM books').get().n;
  const insertBook = db.prepare(`
    INSERT INTO books (host_id, title, author, category, price, stock, description)
    VALUES (@host_id, @title, @author, @category, @price, @stock, @description)
  `);

  let hostId = null;
  const existingHost = db.prepare("SELECT id FROM users WHERE email = ?").get('host@maktabat-tumouh.com');
  if (existingHost) {
    hostId = existingHost.id;
  } else {
    const passwordHash = bcrypt.hashSync('Host@12345', 10);
    const info = db.prepare(`
      INSERT INTO users (name, email, password_hash, role, email_verified)
      VALUES (?, ?, ?, 'host', 1)
    `).run('مكتبة الطموح', 'host@maktabat-tumouh.com', passwordHash);
    hostId = info.lastInsertRowid;
    console.log('Seeded demo host account: host@maktabat-tumouh.com / Host@12345');
  }

  if (bookCount === 0) {
    const insertMany = db.transaction((books) => {
      for (const b of books) insertBook.run({ host_id: hostId, ...b });
    });
    insertMany(INITIAL_BOOKS);
    console.log(`Seeded ${INITIAL_BOOKS.length} books.`);
  } else {
    console.log(`Books table already has ${bookCount} rows, skipping book seed.`);
  }

  const existingUser = db.prepare("SELECT id FROM users WHERE email = ?").get('reader@maktabat-tumouh.com');
  if (!existingUser) {
    const passwordHash = bcrypt.hashSync('Reader@12345', 10);
    db.prepare(`
      INSERT INTO users (name, email, password_hash, role, email_verified)
      VALUES (?, ?, ?, 'user', 1)
    `).run('قارئ تجريبي', 'reader@maktabat-tumouh.com', passwordHash);
    console.log('Seeded demo reader account: reader@maktabat-tumouh.com / Reader@12345');
  }
}

seed();
