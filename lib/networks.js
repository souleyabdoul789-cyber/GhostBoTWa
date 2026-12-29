// Catalogue officiel SasPay (docs.saspay.me/api-reference/reference/formats). off = non routé actuellement.
const C = (code, name, dial, list) => ({ code, name, dial, methods: list.split(';').map(x => { const [c, n, off] = x.split(':'); return { code: c, name: n, ...(off ? { off: true } : {}) }; }) });
export const COUNTRIES = [
    C('NE', 'Niger', 227, 'airtel_ne:Airtel Money'), C('BJ', 'Bénin', 229, 'celtiis_bj:Celtiis Cash;moov_bj:Moov Money;mtn_bj:MTN MoMo'),
    C('BF', 'Burkina Faso', 226, 'moov_bf:Moov;orange_bf:Orange Money'), C('CM', 'Cameroun', 237, 'mtn_cm:MTN MoMo;orange_cm:Orange Money;eu_mobile_cm:EU Mobile Money:off'),
    C('CD', 'RD Congo', 243, 'airtel_cd:Airtel;orange_cd:Orange;vodacom_cd:Vodacom'), C('CI', 'Côte d’Ivoire', 225, 'moov_ci:Moov Money;mtn_ci:MTN MoMo;orange_ci:Orange Money;wave_ci:Wave'),
    C('GH', 'Ghana', 233, 'mtn_gh:MTN MoMo;tigo_gh:AirtelTigo;vodafone_gh:Vodafone'), C('GN', 'Guinée', 224, 'mtn_gn:MTN MoMo;orange_gn:Orange Money:off'),
    C('KE', 'Kenya', 254, 'mpesa_ke:M-Pesa'), C('MW', 'Malawi', 265, 'airtel_mw:Airtel Money;tnm_mw:TNM Mpamba'), C('ML', 'Mali', 223, 'mobi_cash_ml:Mobi Cash;moov_ml:Moov Money;orange_ml:Orange Money'),
    C('NG', 'Nigeria', 234, 'airtel_ng:Airtel Money;mtn_ng:MTN'), C('UG', 'Ouganda', 256, 'airtel_ug:Airtel;mtn_ug:MTN MoMo'), C('RW', 'Rwanda', 250, 'airtel_rw:Airtel;mtn_rw:MTN MoMo'),
    C('SN', 'Sénégal', 221, 'freemoney_sn:Free Money;orange_sn:Orange Money;wave_sn:Wave;wizall_sn:Wizall;e_money_sn:E-Money:off'), C('TZ', 'Tanzanie', 255, 'airtel_tz:Airtel;halopesa_tz:Halopesa;mpesa_tz:M-Pesa Vodacom;tigo_tz:Tigo'),
    C('TG', 'Togo', 228, 'moov_tg:Moov Money;togocel:Togocel Money'), C('ZM', 'Zambie', 260, 'airtel_zm:Airtel;mtn_zm:MTN MoMo;zamtel_zm:Zamtel Kwacha')
];
export const GLOBAL = [{ code: 'card', name: 'Carte Visa / Mastercard' }, { code: 'crypto', name: 'Crypto (stablecoins)' }];
