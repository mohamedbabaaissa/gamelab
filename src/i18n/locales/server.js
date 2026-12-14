/* Translations of API messages. The key is `server.` + the exact English message sent by the backend
   (see tServer in I18nContext). Rows are [english, french, arabic] so the three languages always
   have identical key sets. */
const ROWS = [
  // Client-side (services/http.js)
  ['Network error — please check your connection and try again.',
    'Erreur réseau — veuillez vérifier votre connexion et réessayer.',
    'خطأ في الشبكة — يرجى التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى.'],
  // "Request failed (N)." carries a status number, so it cannot be matched exactly by tServer.
  ['request_failed', 'Request failed ({status}).', 'La requête a échoué ({status}).', 'فشل الطلب ({status}).', true],
  // Insufficient stock (handled by tServer with {name})
  ['insufficient_stock', 'Insufficient stock for {name}.', 'Stock insuffisant pour {name}.', 'المخزون غير كافٍ للمنتج {name}.', true],

  // Rate limits and origin checks
  ['Too many requests. Try again later.', 'Trop de requêtes. Réessayez plus tard.', 'عدد الطلبات كبير جدًا. حاول مرة أخرى لاحقًا.'],
  ['Too many changes. Try again later.', 'Trop de modifications. Réessayez plus tard.', 'عدد التعديلات كبير جدًا. حاول مرة أخرى لاحقًا.'],
  ['Too many registration attempts. Try again later.', 'Trop de tentatives d’inscription. Réessayez plus tard.', 'عدد محاولات التسجيل كبير جدًا. حاول مرة أخرى لاحقًا.'],
  ['Too many login attempts. Try again later.', 'Trop de tentatives de connexion. Réessayez plus tard.', 'عدد محاولات تسجيل الدخول كبير جدًا. حاول مرة أخرى لاحقًا.'],
  ['Too many reset requests. Try again later.', 'Trop de demandes de réinitialisation. Réessayez plus tard.', 'عدد طلبات إعادة التعيين كبير جدًا. حاول مرة أخرى لاحقًا.'],
  ['Too many attempts. Try again later.', 'Trop de tentatives. Réessayez plus tard.', 'عدد المحاولات كبير جدًا. حاول مرة أخرى لاحقًا.'],
  ['Too many orders from this network. Try again later.', 'Trop de commandes depuis ce réseau. Réessayez plus tard.', 'عدد الطلبات من هذه الشبكة كبير جدًا. حاول مرة أخرى لاحقًا.'],
  ['Too many failed attempts for this account. Try again in a few minutes or reset your password.',
    'Trop de tentatives échouées pour ce compte. Réessayez dans quelques minutes ou réinitialisez votre mot de passe.',
    'عدد المحاولات الفاشلة لهذا الحساب كبير جدًا. حاول مرة أخرى بعد بضع دقائق أو أعد تعيين كلمة المرور.'],
  ['Request origin is required.', 'L’origine de la requête est obligatoire.', 'مصدر الطلب مطلوب.'],
  ['Request origin is not allowed.', 'L’origine de la requête n’est pas autorisée.', 'مصدر الطلب غير مسموح به.'],

  // Authentication and access
  ['Sign in required.', 'Connexion requise.', 'يجب تسجيل الدخول.'],
  ['Permission denied.', 'Autorisation refusée.', 'تم رفض الإذن.'],
  ['You do not have access to this resource.', 'Vous n’avez pas accès à cette ressource.', 'ليس لديك صلاحية الوصول إلى هذا المورد.'],
  ['Invalid email or password.', 'E-mail ou mot de passe invalide.', 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'],
  ['Enter a name, a valid email and a password with 8 to 128 characters, a letter and a number.',
    'Saisissez un nom, une adresse e-mail valide et un mot de passe de 8 à 128 caractères contenant une lettre et un chiffre.',
    'أدخل اسمًا وبريدًا إلكترونيًا صالحًا وكلمة مرور من 8 إلى 128 حرفًا تحتوي على حرف ورقم.'],
  ['Enter valid profile details.', 'Saisissez des informations de profil valides.', 'أدخل بيانات ملف شخصي صالحة.'],
  ['Enter your current password to change your email.', 'Saisissez votre mot de passe actuel pour modifier votre e-mail.', 'أدخل كلمة المرور الحالية لتغيير بريدك الإلكتروني.'],
  ['Current password is incorrect.', 'Le mot de passe actuel est incorrect.', 'كلمة المرور الحالية غير صحيحة.'],
  ['Use 8 to 128 characters with a letter and a number.', 'Utilisez 8 à 128 caractères avec une lettre et un chiffre.', 'استخدم من 8 إلى 128 حرفًا مع حرف ورقم.'],
  ['If an account exists for that email, we sent reset instructions.',
    'Si un compte existe pour cet e-mail, nous avons envoyé les instructions de réinitialisation.',
    'إذا كان هناك حساب مرتبط بهذا البريد الإلكتروني، فقد أرسلنا تعليمات إعادة التعيين.'],
  ['This reset link is invalid or has expired. Request a new one.',
    'Ce lien de réinitialisation est invalide ou a expiré. Demandez-en un nouveau.',
    'رابط إعادة التعيين هذا غير صالح أو منتهي الصلاحية. اطلب رابطًا جديدًا.'],

  // Generic errors
  ['Invalid input.', 'Saisie invalide.', 'مدخلات غير صالحة.'],
  ['Invalid request.', 'Requête invalide.', 'طلب غير صالح.'],
  ['Server error.', 'Erreur du serveur.', 'خطأ في الخادم.'],
  ['Request could not be completed.', 'La requête n’a pas pu être traitée.', 'تعذّر إكمال الطلب.'],
  ['A record with those details already exists.', 'Un enregistrement avec ces informations existe déjà.', 'يوجد سجل بهذه البيانات بالفعل.'],
  ['Unsupported image file.', 'Fichier image non pris en charge.', 'ملف الصورة غير مدعوم.'],
  ['Choose a valid JPG, PNG or WebP image (10 MB or smaller).',
    'Choisissez une image JPG, PNG ou WebP valide (10 Mo maximum).',
    'اختر صورة بصيغة JPG أو PNG أو WebP صالحة (حجمها 10 ميغابايت أو أقل).'],
  ['Choose a valid image.', 'Choisissez une image valide.', 'اختر صورة صالحة.'],

  // Orders and cart
  ['Your cart must contain between 1 and 50 line items.', 'Votre panier doit contenir entre 1 et 50 lignes d’articles.', 'يجب أن تحتوي سلتك على ما بين 1 و50 بندًا.'],
  ['Complete valid customer and delivery details.', 'Renseignez des informations client et de livraison valides.', 'أكمل بيانات العميل والتوصيل بشكل صحيح.'],
  ['Enter a valid customer email.', 'Saisissez une adresse e-mail client valide.', 'أدخل بريدًا إلكترونيًا صالحًا للعميل.'],
  ['This checkout is already being processed. Please retry shortly.', 'Cette commande est déjà en cours de traitement. Veuillez réessayer dans un instant.', 'يجري بالفعل معالجة عملية الدفع هذه. يرجى المحاولة مرة أخرى بعد قليل.'],
  ['Please complete the verification and try again.', 'Veuillez effectuer la vérification et réessayer.', 'يرجى إكمال التحقق ثم المحاولة مرة أخرى.'],
  ['Invalid product quantity.', 'Quantité de produit invalide.', 'كمية المنتج غير صالحة.'],
  ['An order can contain at most 20 units in total.', 'Une commande peut contenir au maximum 20 unités au total.', 'يمكن أن يحتوي الطلب على 20 وحدة كحد أقصى في المجموع.'],
  ['A maximum of 10 units per product is allowed.', 'Un maximum de 10 unités par produit est autorisé.', 'يُسمح بحد أقصى 10 وحدات لكل منتج.'],
  ['A product in your cart is no longer available.', 'Un produit de votre panier n’est plus disponible.', 'أحد المنتجات في سلتك لم يعد متوفرًا.'],
  ['Order not found.', 'Commande introuvable.', 'الطلب غير موجود.'],
  ['Invalid order status.', 'Statut de commande invalide.', 'حالة الطلب غير صالحة.'],

  // Products and reviews
  ['Product not found.', 'Produit introuvable.', 'المنتج غير موجود.'],
  ['Only customers can submit reviews.', 'Seuls les clients peuvent publier des avis.', 'يمكن للعملاء فقط إرسال التقييمات.'],
  ['You have already reviewed this product.', 'Vous avez déjà donné votre avis sur ce produit.', 'لقد قمت بتقييم هذا المنتج من قبل.'],
  ['Review not found.', 'Avis introuvable.', 'التقييم غير موجود.'],

  // Admin-side messages (kept so nothing falls back to English if it ever reaches a customer view)
  ['Enter valid product details.', 'Saisissez des informations de produit valides.', 'أدخل بيانات منتج صالحة.'],
  ['Enter valid category details.', 'Saisissez des informations de catégorie valides.', 'أدخل بيانات فئة صالحة.'],
  ['Category not found.', 'Catégorie introuvable.', 'الفئة غير موجودة.'],
  ['Customer not found.', 'Client introuvable.', 'العميل غير موجود.'],
  ['Invalid customer status.', 'Statut du client invalide.', 'حالة العميل غير صالحة.'],
  ['Enter valid employee details.', 'Saisissez des informations d’employé valides.', 'أدخل بيانات موظف صالحة.'],
  ['Choose a valid employee role.', 'Choisissez un rôle d’employé valide.', 'اختر دور موظف صالحًا.'],
  ['Employee not found.', 'Employé introuvable.', 'الموظف غير موجود.'],
  ['Invalid employee status.', 'Statut de l’employé invalide.', 'حالة الموظف غير صالحة.'],
  ['Enter a valid role name and description.', 'Saisissez un nom et une description de rôle valides.', 'أدخل اسمًا ووصفًا صالحين للدور.'],
  ['Role not found.', 'Rôle introuvable.', 'الدور غير موجود.'],
  ['Enter valid pack details.', 'Saisissez des informations de pack valides.', 'أدخل بيانات حزمة صالحة.'],
  ['Pack not found.', 'Pack introuvable.', 'الحزمة غير موجودة.'],
  ['Unknown settings section.', 'Section de paramètres inconnue.', 'قسم الإعدادات غير معروف.'],
  ['Enter valid settings.', 'Saisissez des paramètres valides.', 'أدخل إعدادات صالحة.'],
  ['Choose no more than three homepage deals.', 'Choisissez au maximum trois offres pour la page d’accueil.', 'اختر ثلاثة عروض كحد أقصى للصفحة الرئيسية.'],
  ['Every deal must reference an existing product.', 'Chaque offre doit correspondre à un produit existant.', 'يجب أن يرتبط كل عرض بمنتج موجود.'],
  ['Each deal needs a 1% to 90% discount and a future end time.', 'Chaque offre nécessite une remise de 1 % à 90 % et une date de fin future.', 'يحتاج كل عرض إلى خصم من 1% إلى 90% ووقت انتهاء في المستقبل.'],
];

const out = { en: {}, fr: {}, ar: {} };
for (const row of ROWS) {
  const literal = row[4] === true; // keys like "request_failed" are not an English sentence
  const key = `server.${row[0]}`;
  const [en, fr, ar] = literal ? [row[1], row[2], row[3]] : [row[0], row[1], row[2]];
  out.en[key] = en;
  out.fr[key] = fr;
  out.ar[key] = ar;
}

export default out;
