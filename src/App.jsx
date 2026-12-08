// App.js — SHINDARA PHONEFLAIR COMPLETE REDESIGN
// Supabase + Cart + WhatsApp Orders + Order Tracking
// Mobile-first / responsive / Nigerian states + cities


import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { supabase } from "./supabaseClient.js";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import "./shindara-redesign.css";

const WHATSAPP_NUMBER = "2348118294548";
const PAYSTACK_KEY = "pk_live_d7a7a78de15d84169736f5786afb59709b639905";

const money = (value) =>
  `₦${Number(value || 0).toLocaleString("en-NG")}`;

const generateTrackingNumber = () =>
  `SHP-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 7)
    .toUpperCase()}`;
const ICONS = {
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>,
  cart: <><path d="M3 4h2l2.4 11h10.2L20 7H6" /><circle cx="9" cy="19" r="1.5" /><circle cx="17" cy="19" r="1.5" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  home: <path d="M4 11l8-7 8 7v9H4z" />,
  grid: <><rect x="4" y="4" width="7" height="7" /><rect x="13" y="4" width="7" height="7" /><rect x="4" y="13" width="7" height="7" /><rect x="13" y="13" width="7" height="7" /></>,
  truck: <><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" /><circle cx="7" cy="18" r="1.7" /><circle cx="17" cy="18" r="1.7" /></>,
  shield: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></>,
  headset: <><path d="M4 14v-2a8 8 0 0116 0v2" /><rect x="3" y="14" width="4" height="6" rx="1" /><rect x="17" y="14" width="4" height="6" rx="1" /></>,
};

function Icon({ name, size = 20 }) {
  return (
    <svg className="ic" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}
const CHAT_FAQ = [
  {
    q: "How do I place an order?",
    a: "Add items to your cart, tap Order Cart on WhatsApp, confirm your name and phone number, then continue to WhatsApp. We confirm availability and delivery details with you there.",
  },
  {
    q: "How much is delivery?",
    a: "Delivery time and fee depend on your state. We confirm both with you on WhatsApp when you place your order.",
  },
  {
    q: "Is an item in stock?",
    a: "Each product page shows how many are available. If you're not sure, message us on WhatsApp and we'll check for you.",
  },
  { q: "Track my order", action: "orders" },
];

const NIGERIA_LOCATIONS = {
  Abia: [
    "Aba North", "Aba South", "Arochukwu", "Bende", "Ikwuano", "Isiala Ngwa North",
    "Isiala Ngwa South", "Isuikwuato", "Obingwa", "Ohafia", "Osisioma Ngwa",
    "Ugwunagbo", "Ukwa East", "Ukwa West", "Umuahia North", "Umuahia South",
    "Umunneochi",
  ],
  Adamawa: [
    "Demsa", "Fufore", "Ganye", "Gayuk", "Gombi", "Grie", "Hong", "Jada",
    "Lamurde", "Madagali",
    "Maiha",
    "Mayo Belwa",
    "Michika",
    "Mubi North",
    "Mubi South",
    "Numan",
    "Shelleng",
    "Song",
    "Toungo",
    "Yola North",
    "Yola South",
  ],


  "Akwa Ibom": [
    "Abak",
    "Eastern Obolo",
    "Eket",
    "Esit Eket",
    "Essien Udim",
    "Etim Ekpo",
    "Etinan",
    "Ibeno",
    "Ibesikpo Asutan",
    "Ibiono Ibom",
    "Ika",
    "Ikono",
    "Ikot Abasi",
    "Ikot Ekpene",
    "Ini",
    "Itu",
    "Mbo",
    "Mkpat Enin",
    "Nsit Atai",
    "Nsit Ibom",
    "Nsit Ubium",
    "Obot Akara",
    "Okobo",
    "Onna",
    "Oron",
    "Oruk Anam",
    "Udung Uko",
    "Ukanfun",
    "Uruan",
    "Urue-Offong/Oruko",
    "Uyo",
  ],


  Anambra: [
    "Aguata",
    "Anambra East",
    "Anambra West",
    "Anaocha",
    "Awka North",
    "Awka South",
    "Ayamelum",
    "Dunukofia",
    "Ekwusigo",
    "Idemili North",
    "Idemili South",
    "Ihiala",
    "Njikoka",
    "Nnewi North",
    "Nnewi South",
    "Ogbaru",
    "Onitsha North",
    "Onitsha South",
    "Orumba North",
    "Orumba South",
    "Oyi",
  ],


  Bauchi: [
    "Bauchi",
    "Bogoro",
    "Damban",
    "Darazo",
    "Dass",
    "Gamawa",
    "Ganjuwa",
    "Giade",
    "Itas/Gadau",
    "Jama'are",
    "Katagum",
    "Kirfi",
    "Misau",
    "Ningi",
    "Shira",
    "Tafawa Balewa",
    "Toro",
    "Warji",
    "Zaki",
  ],


  Bayelsa: [
    "Brass",
    "Ekeremor",
    "Kolokuma/Opokuma",
    "Nembe",
    "Ogbia",
    "Sagbama",
    "Southern Ijaw",
    "Yenagoa",
  ],


  Benue: [
    "Ado",
    "Agatu",
    "Apa",
    "Buruku",
    "Gbajimba",
    "Gboko",
    "Guma",
    "Gwer East",
    "Gwer West",
    "Katsina-Ala",
    "Konshisha",
    "Kwande",
    "Logo",
    "Makurdi",
    "Ogbadibo",
    "Ohimini",
    "Oju",
    "Okpokwu",
    "Otukpo",
    "Tarka",
    "Ukum",
    "Ushongo",
    "Vandeikya",
  ],


  Borno: [
    "Abadam",
    "Askira/Uba",
    "Bama",
    "Bayo",
    "Biu",
    "Chibok",
    "Damboa",
    "Dikwa",
    "Gubio",
    "Guzamala",
    "Gwoza",
    "Hawul",
    "Jere",
    "Kaga",
    "Kala/Balge",
    "Konduga",
    "Kukawa",
    "Kwaya Kusar",
    "Mafa",
    "Magumeri",
    "Maiduguri",
    "Marte",
    "Mobbar",
    "Monguno",
    "Ngala",
    "Nganzai",
    "Shani",
  ],


  "Cross River": [
    "Abi",
    "Akamkpa",
    "Akpabuyo",
    "Bakassi",
    "Bekwarra",
    "Biase",
    "Boki",
    "Calabar Municipal",
    "Calabar South",
    "Etung",
    "Ikom",
    "Obanliku",
    "Obubra",
    "Obudu",
    "Odukpani",
    "Ogoja",
    "Yakuur",
    "Yala",
  ],


  Delta: [
    "Aniocha North",
    "Aniocha South",
    "Bomadi",
    "Burutu",
    "Ethiope East",
    "Ethiope West",
    "Ika North East",
    "Ika South",
    "Isoko North",
    "Isoko South",
    "Ndokwa East",
    "Ndokwa West",
    "Okpe",
    "Oshimili North",
    "Oshimili South",
    "Patani",
    "Sapele",
    "Udu",
    "Ughelli North",
    "Ughelli South",
    "Ukwuani",
    "Uvwie",
    "Warri North",
    "Warri South",
    "Warri South West",
  ],


  Ebonyi: [
    "Abakaliki",
    "Afikpo North",
    "Afikpo South",
    "Ebonyi",
    "Ezza North",
    "Ezza South",
    "Ikwo",
    "Ishielu",
    "Ivo",
    "Izzi",
    "Ohaukwu",
    "Onicha",
  ],


  Edo: [
    "Akoko-Edo",
    "Egor",
    "Esan Central",
    "Esan North-East",
    "Esan South-East",
    "Esan West",
    "Etsako Central",
    "Etsako East",
    "Etsako West",
    "Igueben",
    "Ikpoba-Okha",
    "Oredo",
    "Orhionmwon",
    "Ovia North-East",
    "Ovia South-West",
    "Owan East",
    "Owan West",
    "Uhunmwonde",
  ],


  Ekiti: [
    "Ado Ekiti",
    "Aiyekire",
    "Efon",
    "Ekiti East",
    "Ekiti South-West",
    "Ekiti West",
    "Emure",
    "Gbonyin",
    "Ido Osi",
    "Ijero",
    "Ikere",
    "Ikole",
    "Ilejemeje",
    "Irepodun/Ifelodun",
    "Ise/Orun",
    "Moba",
    "Oye",
  ],


  Enugu: [
    "Aninri",
    "Awgu",
    "Enugu East",
    "Enugu North",
    "Enugu South",
    "Ezeagu",
    "Igbo Etiti",
    "Igbo Eze North",
    "Igbo Eze South",
    "Isi-Uzo",
    "Nkanu East",
    "Nkanu West",
    "Nsukka",
    "Oji River",
    "Udenu",
    "Udi",
    "Uzo-Uwani",
  ],


  FCT: [
    "Abaji",
    "Bwari",
    "Gwagwalada",
    "Kuje",
    "Kwali",
    "Municipal Area Council",
    "Abuja",
    "Asokoro",
    "Garki",
    "Gwarinpa",
    "Jabi",
    "Kubwa",
    "Lugbe",
    "Maitama",
    "Nyanya",
    "Wuse",
  ],


  Gombe: [
    "Akko",
    "Balanga",
    "Billiri",
    "Dukku",
    "Funakaye",
    "Gombe",
    "Kaltungo",
    "Kwami",
    "Nafada",
    "Shongom",
    "Yamaltu-Deba",
  ],


  Imo: [
    "Ahiazu Mbaise",
    "Ehime Mbano",
    "Ezinihitte",
    "Ideato North",
    "Ideato South",
    "Ihitte/Uboma",
    "Ikeduru",
    "Isiala Mbano",
    "Isu",
    "Mbaitoli",
    "Ngor Okpala",
    "Njaba",
    "Nkwerre",
    "Nwangele",
    "Obowo",
    "Oguta",
    "Ohaji/Egbema",
    "Okigwe",
    "Orlu",
    "Orsu",
    "Oru East",
    "Oru West",
    "Owerri Municipal",
    "Owerri North",
    "Owerri West",
    "Unuimo",
  ],


  Jigawa: [
    "Auyo",
    "Babura",
    "Biriniwa",
    "Birnin Kudu",
    "Buji",
    "Dutse",
    "Gagarawa",
    "Garki",
    "Gumel",
    "Guri",
    "Gwaram",
    "Gwiwa",
    "Hadejia",
    "Jahun",
    "Kafin Hausa",
    "Kaugama",
    "Kazaure",
    "Kiri Kasama",
    "Kiyawa",
    "Maigatari",
    "Malam Madori",
    "Miga",
    "Ringim",
    "Roni",
    "Sule Tankarkar",
    "Taura",
    "Yankwashi",
  ],


  Kaduna: [
    "Birnin Gwari",
    "Chikun",
    "Giwa",
    "Igabi",
    "Ikara",
    "Jaba",
    "Jema'a",
    "Kachia",
    "Kaduna North",
    "Kaduna South",
    "Kagarko",
    "Kajuru",
    "Kaura",
    "Kauru",
    "Kubau",
    "Kudan",
    "Lere",
    "Makarfi",
    "Sabon Gari",
    "Sanga",
    "Soba",
    "Zangon Kataf",
    "Zaria",
  ],


  Kano: [
    "Ajingi",
    "Albasu",
    "Bagwai",
    "Bebeji",
    "Bichi",
    "Bunkure",
    "Dala",
    "Dambatta",
    "Dawakin Kudu",
    "Dawakin Tofa",
    "Doguwa",
    "Fagge",
    "Gabasawa",
    "Garko",
    "Garun Mallam",
    "Gaya",
    "Gezawa",
    "Gwale",
    "Gwarzo",
    "Kabo",
    "Kano Municipal",
    "Karaye",
    "Kibiya",
    "Kiru",
    "Kumbotso",
    "Kunchi",
    "Kura",
    "Madobi",
    "Makoda",
    "Minjibir",
    "Nasarawa",
    "Rano",
    "Rimin Gado",
    "Rogo",
    "Shanono",
    "Sumaila",
    "Takai",
    "Tarauni",
    "Tofa",
    "Tsanyawa",
    "Tudun Wada",
    "Ungogo",
    "Warawa",
    "Wudil",
  ],


  Katsina: [
    "Bakori",
    "Batagarawa",
    "Batsari",
    "Baure",
    "Bindawa",
    "Charanchi",
    "Dan Musa",
    "Dandume",
    "Danja",
    "Daura",
    "Dutsi",
    "Dutsin-Ma",
    "Faskari",
    "Funtua",
    "Ingawa",
    "Jibia",
    "Kafur",
    "Kaita",
    "Kankara",
    "Kankia",
    "Katsina",
    "Kurfi",
    "Kusada",
    "Mai'Adua",
    "Malumfashi",
    "Mani",
    "Mashi",
    "Matazu",
    "Musawa",
    "Rimi",
    "Sabuwa",
    "Safana",
    "Sandamu",
    "Zango",
  ],


  Kebbi: [
    "Aleiro",
    "Arewa",
    "Argungu",
    "Augie",
    "Bagudo",
    "Birnin Kebbi",
    "Birnin Kebbi Municipal",
    "Bunza",
    "Dandi",
    "Dankowasagu",
    "Fakai",
    "Gwandu",
    "Jega",
    "Kalgo",
    "Koko/Besse",
    "Maiyama",
    "Ngaski",
    "Sakaba",
    "Shanga",
    "Suru",
    "Wasagu/Danko",
    "Yauri",
    "Zuru",
  ],


  Kogi: [
    "Adavi",
    "Ajaokuta",
    "Ankpa",
    "Bassa",
    "Dekina",
    "Ibaji",
    "Idah",
    "Igalamela-Odolu",
    "Ijumu",
    "Kabba/Bunu",
    "Kogi",
    "Lokoja",
    "Mopa-Muro",
    "Ofu",
    "Ogori/Magongo",
    "Okehi",
    "Okene",
    "Olamaboro",
    "Omala",
    "Yagba East",
    "Yagba West",
  ],


  Kwara: [
    "Asa",
    "Baruten",
    "Edu",
    "Ekiti",
    "Ifelodun",
    "Ilorin East",
    "Ilorin South",
    "Ilorin West",
    "Irepodun",
    "Isin",
    "Kaiama",
    "Moro",
    "Offa",
    "Oke Ero",
    "Oyun",
    "Pategi",
    "Ilorin",
    "Jebba",
    "Lafiagi",
  ],


  Lagos: [
    "Agege",
    "Ajeromi-Ifelodun",
    "Alimosho",
    "Amuwo-Odofin",
    "Apapa",
    "Badagry",
    "Epe",
    "Eti-Osa",
    "Ibeju-Lekki",
    "Ifako-Ijaiye",
    "Ikeja",
    "Ikorodu",
    "Kosofe",
    "Lagos Island",
    "Lagos Mainland",
    "Mushin",
    "Ojo",
    "Oshodi-Isolo",
    "Shomolu",
    "Surulere",
    "Lekki",
    "Victoria Island",
    "Yaba",
  ],


  Nasarawa: [
    "Akwanga",
    "Awe",
    "Doma",
    "Karu",
    "Keana",
    "Keffi",
    "Kokona",
    "Lafia",
    "Nasarawa",
    "Nasarawa Eggon",
    "Obi",
    "Toto",
    "Wamba",
  ],


  Niger: [
    "Agaie",
    "Agwara",
    "Bida",
    "Borgu",
    "Bosso",
    "Chanchaga",
    "Edati",
    "Gbako",
    "Gurara",
    "Katcha",
    "Kontagora",
    "Lapai",
    "Lavun",
    "Magama",
    "Mariga",
    "Mashegu",
    "Mokwa",
    "Munya",
    "Paikoro",
    "Rafi",
    "Rijau",
    "Shiroro",
    "Suleja",
    "Tafa",
    "Wushishi",
    "Minna",
  ],


  Ogun: [
    "Abeokuta North",
    "Abeokuta South",
    "Ado-Odo/Ota",
    "Ewekoro",
    "Ifo",
    "Ijebu East",
    "Ijebu North",
    "Ijebu North East",
    "Ijebu Ode",
    "Ikenne",
    "Imeko Afon",
    "Ipokia",
    "Obafemi Owode",
    "Odeda",
    "Odogbolu",
    "Ogun Waterside",
    "Remo North",
    "Sagamu",
    "Yewa North",
    "Yewa South",
    "Abeokuta",
    "Ota",
    "Ilaro",
    "Iperu",
    "Ishara",
  ],


  Ondo: [
    "Akoko North-East",
    "Akoko North-West",
    "Akoko South-East",
    "Akoko South-West",
    "Akure North",
    "Akure South",
    "Ese Odo",
    "Idanre",
    "Ifedore",
    "Ilaje",
    "Ile Oluji/Okeigbo",
    "Irele",
    "Odigbo",
    "Okitipupa",
    "Ondo East",
    "Ondo West",
    "Ose",
    "Owo",
    "Akure",
    "Ikare",
    "Ondo",
    "Ore",
  ],


  Osun: [
    "Atakunmosa East",
    "Atakunmosa West",
    "Ayedaade",
    "Ayedire",
    "Boluwaduro",
    "Boripe",
    "Ede North",
    "Ede South",
    "Egbedore",
    "Ejigbo",
    "Ife Central",
    "Ife East",
    "Ife North",
    "Ife South",
    "Ifedayo",
    "Ifelodun",
    "Ila",
    "Ilesa East",
    "Ilesa West",
    "Irepodun",
    "Irewole",
    "Isokan",
    "Iwo",
    "Obokun",
    "Odo Otin",
    "Ola Oluwa",
    "Olorunda",
    "Oriade",
    "Orolu",
    "Osogbo",
    "Ikirun",
    "Ila Orangun",
  ],


  Oyo: [
    "Afijio",
    "Akinyele",
    "Atiba",
    "Atisbo",
    "Egbeda",
    "Ibadan North",
    "Ibadan North-East",
    "Ibadan North-West",
    "Ibadan South-East",
    "Ibadan South-West",
    "Ibarapa Central",
    "Ibarapa East",
    "Ibarapa North",
    "Ido",
    "Irepo",
    "Iseyin",
    "Itesiwaju",
    "Iwajowa",
    "Kajola",
    "Lagelu",
    "Ogbomosho North",
    "Ogbomosho South",
    "Ogo Oluwa",
    "Olorunsogo",
    "Oluyole",
    "Ona Ara",
    "Orelope",
    "Oriire",
    "Oyo East",
    "Oyo West",
    "Saki East",
    "Saki West",
    "Surulere",
    "Ibadan",
    "Oyo",
    "Saki",
    "Ogbomosho",
  ],


  Plateau: [
    "Barkin Ladi",
    "Bassa",
    "Bokkos",
    "Jos East",
    "Jos North",
    "Jos South",
    "Kanam",
    "Kanke",
    "Langtang North",
    "Langtang South",
    "Mangu",
    "Mikang",
    "Pankshin",
    "Qua'an Pan",
    "Riyom",
    "Shendam",
    "Wase",
    "Jos",
  ],


  Rivers: [
    "Abua/Odual",
    "Ahoada East",
    "Ahoada West",
    "Akuku-Toru",
    "Andoni",
    "Asari-Toru",
    "Bonny",
    "Degema",
    "Eleme",
    "Emohua",
    "Etche",
    "Gokana",
    "Ikwerre",
    "Khana",
    "Obio/Akpor",
    "Ogba/Egbema/Ndoni",
    "Ogu/Bolo",
    "Okrika",
    "Omuma",
    "Opobo/Nkoro",
    "Oyigbo",
    "Port Harcourt",
    "Tai",
  ],


  Sokoto: [
    "Binji",
    "Bodinga",
    "Dange Shuni",
    "Gada",
    "Goronyo",
    "Gudu",
    "Gwadabawa",
    "Illela",
    "Isa",
    "Kebbe",
    "Kware",
    "Rabah",
    "Sabon Birni",
    "Shagari",
    "Silame",
    "Sokoto North",
    "Sokoto South",
    "Tambuwal",
    "Tangaza",
    "Tureta",
    "Wamakko",
    "Wurno",
    "Yabo",
    "Sokoto",
  ],


  Taraba: [
    "Ardo Kola",
    "Bali",
    "Donga",
    "Gashaka",
    "Gassol",
    "Ibi",
    "Jalingo",
    "Karim Lamido",
    "Kumi",
    "Lau",
    "Sardauna",
    "Takum",
    "Ussa",
    "Wukari",
    "Yorro",
    "Zing",
  ],


  Yobe: [
    "Bade",
    "Bursari",
    "Damaturu",
    "Fika",
    "Fune",
    "Geidam",
    "Gujba",
    "Gulani",
    "Jakusko",
    "Karasuwa",
    "Machina",
    "Nangere",
    "Nguru",
    "Potiskum",
    "Tarmuwa",
    "Yunusari",
    "Yusufari",
  ],


  Zamfara: [
    "Anka",
    "Bakura",
    "Birnin Magaji/Kiyaw",
    "Bukunyu",
    "Bungudu",
    "Bukkuyum",
    "Gummi",
    "Gusau",
    "Kaura Namoda",
    "Maradun",
    "Maru",
    "Shinkafi",
    "Talata Mafara",
    "Tsafe",
    "Zurmi",
  ],
};


/* =========================================================
   CATEGORIES
   ========================================================= */


// Fallback only — used if the categories table is empty or fails to load.
const FALLBACK_CATEGORIES = [
  { name: "Phone Cases", icon: "▢" },
  { name: "Chargers", icon: "⚡" },
  { name: "Cables", icon: "⌁" },
  { name: "Power Banks", icon: "▮" },
  { name: "Audio", icon: "◐" },
  { name: "Smart Watches", icon: "◔" },
  { name: "Screen Protectors", icon: "◈" },
];

const PICKUP_LOCATIONS = [
  { name: "Ikeja Pickup Hub", city: "Ikeja", state: "Lagos", address: "Allen Avenue, Ikeja" },
  { name: "Lekki Pickup Hub", city: "Lekki", state: "Lagos", address: "Admiralty Way, Lekki Phase 1" },
  { name: "Wuse Pickup Hub", city: "Wuse", state: "FCT", address: "Aminu Kano Crescent, Wuse 2" },
  { name: "Port Harcourt Pickup Hub", city: "Port Harcourt", state: "Rivers", address: " Aba Road, Port Harcourt" },
];

const getDeliveryEstimate = (state, city, method = "delivery") => {
  if (method === "pickup") return { min: 1, max: 2, label: "Ready for pickup in 1–2 business days" };
  if (!state) return { min: 3, max: 7, label: "Select your location for an estimate" };

  const sameRegion = ["Lagos", "FCT"].includes(state);
  const majorCity = /ikeja|lekki|victoria island|wuse|garki|abuja|port harcourt|ibadan/i.test(city || "");
  const min = sameRegion && majorCity ? 1 : sameRegion ? 2 : 3;
  const max = sameRegion && majorCity ? 3 : sameRegion ? 4 : 7;
  return { min, max, label: `Delivery in ${min}–${max} business days` };
};


/* =========================================================
   HELPERS
   ========================================================= */


const getProductImage = (product) =>
  product?.image_url ||
  product?.image ||
  product?.imageUrl ||
  "";


const normalizeCategory = (value) =>
  String(value || "").trim().toLowerCase();


const categoryMatches = (product, selectedCategory) => {
  if (selectedCategory === "All") return true;


  const cat = normalizeCategory(product?.category);
  const target = normalizeCategory(selectedCategory);


  if (cat.includes(target)) return true;


  if (
    selectedCategory === "Audio" &&
    /(airpod|airpods|earbud|earbuds|headphone|headphones|speaker|audio)/i.test(
      `${product?.name || ""} ${product?.category || ""}`
    )
  ) {
    return true;
  }


  if (
    selectedCategory === "Smart Watches" &&
    /(smartwatch|smart watch|apple watch|watch)/i.test(
      `${product?.name || ""} ${product?.category || ""}`
    )
  ) {
    return true;
  }


  if (
    selectedCategory === "Phone Cases" &&
    /(case|cover)/i.test(`${product?.name || ""} ${product?.category || ""}`)
  ) {
    return true;
  }


  if (
    selectedCategory === "Power Banks" &&
    /(power ?bank|powerbank)/i.test(
      `${product?.name || ""} ${product?.category || ""}`
    )
  ) {
    return true;
  }


  if (
    selectedCategory === "Chargers" &&
    /(charger|charging)/i.test(
      `${product?.name || ""} ${product?.category || ""}`
    )
  ) {
    return true;
  }


  if (
    selectedCategory === "Cables" &&
    /(cable|cord)/i.test(`${product?.name || ""} ${product?.category || ""}`)
  ) {
    return true;
  }


  if (
    selectedCategory === "Screen Protectors" &&
    /(screen protector|tempered|protector)/i.test(
      `${product?.name || ""} ${product?.category || ""}`
    )
  ) {
    return true;
  }


  return false;
};


/* =========================================================
   MODAL COMPONENT
   ========================================================= */

function Modal({ children, onClose, wide = false, processing = false, skeleton = null }) {
  const [entering, setEntering] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setEntering(false), 400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className="modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !processing) {
          onClose();
        }
      }}
    >
      <div
        className={`modal ${wide ? "modal-wide" : ""}`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          className="modal-close"
          onClick={onClose}
          disabled={processing}
          aria-label="Close"
        >
          ×
        </button>

        {entering && skeleton === "product" ? (
          <div className="product-modal">
            <div className="product-modal-image">
              <div className="product-modal-image-frame">
                <div className="skeleton-box" style={{ width: "100%", height: "100%" }} />
              </div>
            </div>
            <div className="product-modal-content">
              <div className="skeleton-box skeleton-line" style={{ width: "30%", height: "18px", marginTop: 0 }} />
              <div className="skeleton-box skeleton-line" style={{ width: "72%", height: "22px", marginTop: "14px" }} />
              <div className="skeleton-box skeleton-line" style={{ width: "90%", marginTop: "16px" }} />
              <div className="skeleton-box skeleton-line" style={{ width: "55%" }} />
              <div className="skeleton-box skeleton-line" style={{ width: "38%", height: "24px", marginTop: "18px" }} />
              <div className="skeleton-box" style={{ width: "100%", height: "48px", borderRadius: "999px", marginTop: "20px" }} />
            </div>
          </div>
        ) : entering && skeleton === "list" ? (
          <div className="skeleton-list">
            {Array.from({ length: 3 }).map((_, index) => (
              <div className="skeleton-list-row" key={index}>
                <div className="skeleton-box" style={{ width: "64px", height: "64px", borderRadius: "8px", flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div className="skeleton-box skeleton-line" style={{ width: "60%", marginTop: 0 }} />
                  <div className="skeleton-box skeleton-line" style={{ width: "35%" }} />
                </div>
              </div>
            ))}
          </div>
        ) : entering ? (
          <div className="modal-loading">
            <div className="mini-spinner" />
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

/* =========================================================
   SKELETON PRODUCT CARD
   (shown briefly while the grid "loads" after a category,
   search, or sort change — mimics the feel of a network
   fetch even though the data is already in memory)
   ========================================================= */

function SkeletonCard() {
  return (
    <div className="product-card skeleton-card">
      <div className="skeleton-box skeleton-image" />
      <div className="product-content">
        <div className="skeleton-box skeleton-line" style={{ width: "40%" }} />
        <div className="skeleton-box skeleton-line" style={{ width: "85%" }} />
        <div className="skeleton-box skeleton-line" style={{ width: "55%" }} />
      </div>
    </div>
  );
}

/* =========================================================
   REVEAL ON SCROLL
   ========================================================= */

function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? "reveal-visible" : ""} ${className}`}
      style={{ transitionDelay: visible ? `${delay}ms` : "0ms" }}
    >
      {children}
    </div>
  );
}

/* =========================================================
   APP
   ========================================================= */


export default function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);


  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("shindara-guest-cart") || "[]");
    } catch {
      return [];
    }
  });
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [siteSettings, setSiteSettings] = useState(() => {
    try {
      const cached = JSON.parse(localStorage.getItem("shindara-site-settings-cache") || "{}");
      return {
        logo_url: cached.logo_url || "",
        tagline: cached.tagline || "",
        instagram_url: cached.instagram_url || "",
        tiktok_url: cached.tiktok_url || "",
        support_email: cached.support_email || "",
        whatsapp_number: cached.whatsapp_number || "",
      };
    } catch {
      return {
        logo_url: "",
        tagline: "",
        instagram_url: "",
        tiktok_url: "",
        support_email: "",
        whatsapp_number: "",
      };
    }
  });
  const [deliveryFees, setDeliveryFees] = useState({});
  const [wishlist, setWishlist] = useState([]);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    if (!siteSettings.logo_url) return;

    let icon = document.querySelector('link[rel="apple-touch-icon"]');
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "apple-touch-icon";
      document.head.appendChild(icon);
    }
    icon.href = siteSettings.logo_url;
  }, [siteSettings.logo_url]);

  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewPhotoUrl, setReviewPhotoUrl] = useState("");
  const [reviewPhotoUploading, setReviewPhotoUploading] = useState(false);
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);



  const [loading, setLoading] = useState(true);
  const [cartLoading, setCartLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [processing, setProcessing] = useState(false);


  const [modal, setModal] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [productQuantity, setProductQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const galleryScrollRef = useRef(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [whatsAppOrder, setWhatsAppOrder] = useState(null);
  const [whatsAppDraft, setWhatsAppDraft] = useState([]);
  const [whatsAppCustomer, setWhatsAppCustomer] = useState({ name: "", phone: "" });


  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [gridLoading, setGridLoading] = useState(false);


  const [notice, setNotice] = useState("");


  const [authMode, setAuthMode] = useState("login");
  const [authError, setAuthError] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [authName, setAuthName] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [newPasswordLoading, setNewPasswordLoading] = useState(false);
  const [newPasswordError, setNewPasswordError] = useState("");


  const [checkout, setCheckout] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    state: "",
    city: "",
    deliveryMethod: "delivery",
    pickupLocation: "",
  });


  const [checkoutError, setCheckoutError] = useState("");
  const [hasSavedAddress, setHasSavedAddress] = useState(false);
  const [editingAddress, setEditingAddress] = useState(false);
  const [saveAddress, setSaveAddress] = useState(true);
  const [promoCode, setPromoCode] = useState("");


  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("themePreference") || "system";
    } catch {
      return "system";
    }
  });


  const [mobileMenu, setMobileMenu] = useState(false);
  const [accountView, setAccountView] = useState("menu");
  const [headerSearchOpen, setHeaderSearchOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatAnswer, setChatAnswer] = useState(null);

  const noticeTimer = useRef(null);


  /* =======================================================
     NOTICE
     ======================================================= */


  const showNotice = useCallback((message) => {
    setNotice(message);


    if (noticeTimer.current) {
      clearTimeout(noticeTimer.current);
    }


    noticeTimer.current = setTimeout(() => {
      setNotice("");
    }, 3500);
  }, []);


  /* =======================================================
     THEME
     ======================================================= */


  useEffect(() => {
    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    const applyTheme = () => {
      const resolvedTheme = theme === "system" ? (colorScheme.matches ? "dark" : "light") : theme;
      document.documentElement.dataset.theme = resolvedTheme;
    };

    try {
      localStorage.setItem("themePreference", theme);
    } catch {}

    applyTheme();
    colorScheme.addEventListener("change", applyTheme);
    return () => colorScheme.removeEventListener("change", applyTheme);
  }, [theme]);


  /* =======================================================
     REAL PRODUCT PAGE ROUTING
     A product opened at /product/:id is a genuine page — its
     own URL, working browser back/forward, shareable links —
     not an overlay on top of the homepage.
     ======================================================= */


  const productRouteMatch = location.pathname.match(/^\/product\/([^/]+)\/?$/);
  const routedProductId = productRouteMatch ? productRouteMatch[1] : null;
  const isCartRoute = location.pathname === "/cart";
  const isCheckoutRoute = location.pathname === "/checkout";
  const isCategoriesRoute = location.pathname === "/categories";

  useEffect(() => {
    if (!routedProductId) return;

    const found = products.find((p) => String(p.id) === routedProductId);

    if (found) {
      setSelectedProduct(found);
      setGalleryIndex(0);
      setReviewFormOpen(false);
      setReviewRating(0);
      setReviewComment("");
      setProductQuantity(1);
      setSelectedVariant(found.variants && found.variants.length > 0 ? found.variants[0] : null);
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [routedProductId, products]);


  /* =======================================================
     BASIC SEO — dynamic page title per product
     (This is a client-side title change, which helps when
     customers share a link on WhatsApp or bookmark a page —
     it does NOT give full search-engine SEO benefits, since
     this is a single-page app; genuine Google indexing of
     individual products would need server-side rendering.)
     ======================================================= */


  useEffect(() => {
    if (routedProductId && selectedProduct) {
      document.title = `${selectedProduct.name} | Shindara PhoneFlair`;
    } else {
      document.title = "Shindara PhoneFlair";
    }
  }, [routedProductId, selectedProduct]);


  /* =======================================================
     PRODUCT LOADING
     ======================================================= */


  const loadProducts = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });


      if (error) {
        console.error("Products:", error);
        return;
      }


      setProducts(data || []);
    } catch (error) {
      console.error(error);
    }
  }, []);


  /* =======================================================
     CATEGORIES & SITE SETTINGS
     ======================================================= */


  const loadCategories = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error) throw error;

      if (data && data.length > 0) {
        setCategories(
          data.map((c) => ({ name: c.name, icon: c.icon || "◆", image_url: c.image_url || "" }))
        );
      }
    } catch (error) {
      console.error("Categories:", error);
      // keep FALLBACK_CATEGORIES on failure
    }
  }, []);


  const loadSiteSettings = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        const settings = {
          logo_url: data.logo_url || "",
          tagline: data.tagline || "",
          instagram_url: data.instagram_url || "",
          tiktok_url: data.tiktok_url || "",
          support_email: data.support_email || "",
          whatsapp_number: data.whatsapp_number || "",
        };
        setSiteSettings(settings);

        try {
          localStorage.setItem("shindara-site-settings-cache", JSON.stringify(settings));
        } catch {
          // localStorage can fail in private browsing — harmless to skip caching
        }
      }
    } catch (error) {
      console.error("Site settings:", error);
    }
  }, []);


  const loadDeliveryFees = useCallback(async () => {
    try {
      const { data, error } = await supabase.from("delivery_fees").select("*");

      if (error) throw error;

      const map = {};
      (data || []).forEach((row) => {
        map[row.state] = Number(row.fee) || 0;
      });
      setDeliveryFees(map);
    } catch (error) {
      console.error("Delivery fees:", error);
    }
  }, []);


  const loadReviews = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setReviews(data || []);
    } catch (error) {
      console.error("Reviews:", error);
    }
  }, []);



  const uploadReviewPhoto = useCallback(
    async (file) => {
      if (!file || !user) return;
      setReviewPhotoUploading(true);

      try {
        const ext = file.name.split(".").pop();
        const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("review-photos")
          .upload(path, file, { cacheControl: "3600", upsert: false });

        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from("review-photos").getPublicUrl(path);
        setReviewPhotoUrl(data.publicUrl);
      } catch (error) {
        console.error("Review photo upload:", error);
        showNotice("Could not upload photo.");
      } finally {
        setReviewPhotoUploading(false);
      }
    },
    [user, showNotice]
  );


  const submitReview = useCallback(
    async (productId) => {
      if (!user) return false;
      if (reviewRating < 1) {
        showNotice("Please choose a star rating.");
        return false;
      }

      setReviewSaving(true);

      try {
        const { error } = await supabase.from("reviews").upsert(
          {
            user_id: user.id,
            product_id: productId,
            customer_name: profile?.full_name || "Customer",
            rating: reviewRating,
            comment: reviewComment.trim(),
            photo_url: reviewPhotoUrl || null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,product_id" }
        );

        if (error) throw error;

        showNotice("Thanks for your review!");
        setReviewRating(0);
        setReviewComment("");
        setReviewPhotoUrl("");
        await loadReviews();
        return true;
      } catch (error) {
        console.error("Review submit:", error);
        showNotice(error?.message || "Could not save your review.");
        return false;
      } finally {
        setReviewSaving(false);
      }
    },
    [user, profile, reviewRating, reviewComment, reviewPhotoUrl, loadReviews, showNotice]
  );


  /* =======================================================
     PROFILE
     ======================================================= */


  const loadProfile = useCallback(async (id) => {
    if (!id) return;


    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", id)
        .maybeSingle();


      if (error) {
        console.error("Profile:", error);
        return;
      }


      if (data) {
        setProfile(data);


        setCheckout((previous) => ({
          ...previous,
          name: data.full_name || previous.name || "",
          phone: data.phone || previous.phone || "",
          email: data.email || previous.email || "",
          address: data.address || previous.address || "",
          state: data.state || previous.state || "",
          city: data.city || previous.city || "",
        }));

        if (data.address && data.state && data.city) {
          setHasSavedAddress(true);
          setEditingAddress(false);
        }
      }
    } catch (error) {
      console.error(error);
    }
  }, []);


  /* =======================================================
     CART
     ======================================================= */


  const loadCart = useCallback(async (id) => {
    if (!id) return;


    setCartLoading(true);


    try {
      const { data, error } = await supabase
        .from("cart_items")
        .select(`
          *,
          products:product_id(*)
        `)
        .eq("user_id", id);


      if (error) {
        console.error("Cart:", error);
        setCart([]);
        return;
      }


      const formatted = (data || [])
        .filter((item) => item.products)
        .map((item) => {
          const product = item.products;


          return {
            ...item,
            product,
            subtotal:
              Number(product?.price || 0) * Number(item.quantity || 0),
          };
        });


      setCart(formatted);
    } catch (error) {
      console.error(error);
    } finally {
      setCartLoading(false);
    }
  }, []);


  /* =======================================================
     WISHLIST
     ======================================================= */


  const loadWishlist = useCallback(async (id) => {
    if (!id) {
      setWishlist([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("wishlist_items")
        .select("product_id")
        .eq("user_id", id);

      if (error) throw error;

      setWishlist((data || []).map((row) => row.product_id));
    } catch (error) {
      console.error("Wishlist:", error);
    }
  }, []);


  const toggleWishlist = useCallback(
    async (product) => {
      if (!user) {
        setAuthMode("login");
        setModal("auth");
        showNotice("Sign in to save items to your wishlist.");
        return;
      }

      const isSaved = wishlist.includes(product.id);

      try {
        if (isSaved) {
          const { error } = await supabase
            .from("wishlist_items")
            .delete()
            .eq("user_id", user.id)
            .eq("product_id", product.id);

          if (error) throw error;

          setWishlist((prev) => prev.filter((id) => id !== product.id));
        } else {
          const { error } = await supabase
            .from("wishlist_items")
            .insert({ user_id: user.id, product_id: product.id });

          if (error) throw error;

          setWishlist((prev) => [...prev, product.id]);
          showNotice(`${product.name} saved to your wishlist.`);
        }
      } catch (error) {
        console.error("Wishlist toggle:", error);
        showNotice("Could not update your wishlist.");
      }
    },
    [user, wishlist, showNotice]
  );


  /* =======================================================
     ORDERS
     ======================================================= */


  const loadOrders = useCallback(async (id) => {
    if (!id) return;


    try {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", id)
        .order("created_at", { ascending: false });


      if (error) {
        console.error("Orders:", error);
        setOrders([]);
        return;
      }


      const orderData = data || [];


      const completeOrders = await Promise.all(
        orderData.map(async (order) => {
          const { data: items, error: itemsError } = await supabase
            .from("order_items")
            .select(`
              *,
              products:product_id(*)
            `)
            .eq("order_id", order.id);


          if (itemsError) {
            console.error("Order items:", itemsError);
          }


          return {
            ...order,
            items: items || [],
          };
        })
      );


      setOrders(completeOrders);
    } catch (error) {
      console.error(error);
    }
  }, []);


  /* =======================================================
     INITIALIZATION
     ======================================================= */


  useEffect(() => {
    let mounted = true;


    const finishPendingCheckoutIfNeeded = async (userId) => {
      let pending = false;
      try {
        pending = sessionStorage.getItem("shindara-pending-checkout") === "1";
      } catch {}

      if (!pending) return;

      try {
        sessionStorage.removeItem("shindara-pending-checkout");
      } catch {}

      let guestItems = [];
      try {
        guestItems = JSON.parse(localStorage.getItem("shindara-guest-cart") || "[]");
      } catch {}

      if (guestItems.length > 0) {
        for (const item of guestItems) {
          try {
            const { data: existingRow } = await supabase
              .from("cart_items")
              .select("id, quantity")
              .eq("user_id", userId)
              .eq("product_id", item.product_id)
              .maybeSingle();

            if (existingRow) {
              await supabase
                .from("cart_items")
                .update({ quantity: Number(existingRow.quantity || 0) + Number(item.quantity || 0) })
                .eq("id", existingRow.id);
            } else {
              await supabase.from("cart_items").insert({
                user_id: userId,
                product_id: item.product_id,
                quantity: item.quantity,
              });
            }
          } catch (error) {
            console.error("Cart merge:", error);
          }
        }

        try {
          localStorage.removeItem("shindara-guest-cart");
        } catch {}

        await loadCart(userId);
      }

      setCheckoutError("");
      navigate("/checkout");
    };


    const initialize = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();


        if (!mounted) return;


        const currentUser = session?.user || null;


        setUser(currentUser);


        await Promise.all([
          loadProducts(),
          loadCategories(),
          loadSiteSettings(),
          loadDeliveryFees(),
          loadReviews(),
        ]);


        if (currentUser) {
          await Promise.all([
            loadProfile(currentUser.id),
            loadCart(currentUser.id),
            loadOrders(currentUser.id),
            loadWishlist(currentUser.id),
          ]);

          await finishPendingCheckoutIfNeeded(currentUser.id);
        }
      } catch (error) {
        console.error("Initialization:", error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };


    initialize();


    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      const currentUser = session?.user || null;


      setUser(currentUser);

      if (event === "PASSWORD_RECOVERY") {
        setModal("newPassword");
      }


      if (currentUser) {
        await Promise.all([
          loadProfile(currentUser.id),
          loadCart(currentUser.id),
          loadOrders(currentUser.id),
          loadWishlist(currentUser.id),
        ]);

        await finishPendingCheckoutIfNeeded(currentUser.id);
      } else {
        setProfile(null);
        setCart([]);
        setOrders([]);
        setWishlist([]);
      }
    });


    return () => {
      mounted = false;
      subscription?.unsubscribe();


      if (noticeTimer.current) {
        clearTimeout(noticeTimer.current);
      }
    };
  }, [loadProducts, loadProfile, loadCart, loadOrders]);


  /* =======================================================
     CART COMPUTED
     ======================================================= */


  const cartTotal = useMemo(
    () =>
      cart.reduce(
        (total, item) => total + Number(item.subtotal || 0),
        0
      ),
    [cart]
  );


  const deliveryFee = useMemo(
    () => checkout.deliveryMethod === "pickup" ? 0 : Number(deliveryFees[checkout.state] || 0),
    [deliveryFees, checkout.state, checkout.deliveryMethod]
  );

  const deliveryEstimate = useMemo(
    () => getDeliveryEstimate(checkout.state, checkout.city, checkout.deliveryMethod),
    [checkout.state, checkout.city, checkout.deliveryMethod]
  );


  const orderTotal = useMemo(
    () => cartTotal + deliveryFee,
    [cartTotal, deliveryFee]
  );


  const cartCount = useMemo(
    () =>
      cart.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
      ),
    [cart]
  );


  /* =======================================================
     ADD TO CART
     ======================================================= */


  const addToCart = useCallback(
    async (product, options = {}) => {
      const qty = Math.max(1, Number(options.quantity) || 1);
      const variant = options.variant || null;
      const stock = Number(product?.stock || 0);


      if (stock <= 0) {
        showNotice("This product is currently sold out.");
        return false;
      }


      if (!user) {
        const existing = cart.find(
          (item) => item.product_id === product.id && (item.variant || null) === variant
        );

        if (existing) {
          const nextQuantity = Number(existing.quantity || 0) + qty;

          if (nextQuantity > stock) {
            showNotice(`Only ${stock} available.`);
            return false;
          }

          setCart((prev) =>
            prev.map((item) =>
              item.product_id === product.id && (item.variant || null) === variant
                ? { ...item, quantity: nextQuantity, subtotal: nextQuantity * Number(product.price || 0) }
                : item
            )
          );
        } else {
          setCart((prev) => [
            ...prev,
            {
              id: `guest-${product.id}-${variant || "default"}`,
              product_id: product.id,
              product,
              variant,
              quantity: qty,
              subtotal: qty * Number(product.price || 0),
            },
          ]);
        }

        showNotice(`${product.name} added to your cart.`);
        return true;
      }


      try {
        const existing = cart.find(
          (item) => item.product_id === product.id && (item.variant || null) === variant
        );


        if (existing) {
          const nextQuantity = Number(existing.quantity || 0) + qty;


          if (nextQuantity > stock) {
            showNotice(`Only ${stock} available.`);
            return false;
          }


          const { error } = await supabase
            .from("cart_items")
            .update({ quantity: nextQuantity })
            .eq("id", existing.id)
            .eq("user_id", user.id);


          if (error) throw error;
        } else {
          const { error } = await supabase
            .from("cart_items")
            .insert({
              user_id: user.id,
              product_id: product.id,
              quantity: qty,
              variant,
            });


          if (error) throw error;
        }


        await loadCart(user.id);
        showNotice(`${product.name} added to your cart.`);
        return true;
      } catch (error) {
        console.error("Add cart:", error);
        showNotice("Could not add this product.");
        return false;
      }
    },
    [user, cart, loadCart, showNotice]
  );


  const [cartBounce, setCartBounce] = useState(false);
  const [justAddedId, setJustAddedId] = useState(null);


  /* =======================================================
     NOTIFY ME WHEN BACK IN STOCK
     ======================================================= */


  const requestStockNotify = useCallback(
    async (product) => {
      const email = window.prompt(
        `We'll email you when "${product.name}" is back in stock. Enter your email:`,
        user?.email || ""
      );

      if (!email) return;

      if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
        showNotice("Please enter a valid email address.");
        return;
      }

      try {
        const { error } = await supabase.from("stock_notify_requests").insert({
          product_id: product.id,
          email: email.trim().toLowerCase(),
        });

        if (error) throw error;

        showNotice("We'll email you as soon as it's back!");
      } catch (error) {
        console.error("Notify request:", error);
        showNotice("Could not save your request.");
      }
    },
    [user, showNotice]
  );

  const celebrateAdd = useCallback((productId) => {
    setCartBounce(true);
    setJustAddedId(productId);
    setTimeout(() => setCartBounce(false), 500);
    setTimeout(() => setJustAddedId((current) => (current === productId ? null : current)), 1200);
  }, []);


  useEffect(() => {
    if (modal !== "success") return;
    const timer = setTimeout(() => setModal("tracking"), 2200);
    return () => clearTimeout(timer);
  }, [modal]);


  /* =======================================================
     UPDATE QUANTITY
     ======================================================= */


  const updateQuantity = useCallback(
    async (item, change) => {
      if (!item) return;


      const current = Number(item.quantity || 0);
      const next = current + change;


      if (!user) {
        if (next <= 0) {
          setCart((prev) => prev.filter((c) => c.id !== item.id));
          return;
        }

        const stock = Number(item.product?.stock || 0);

        if (next > stock) {
          showNotice(`Only ${stock} available.`);
          return;
        }

        setCart((prev) =>
          prev.map((c) =>
            c.id === item.id
              ? { ...c, quantity: next, subtotal: next * Number(c.product?.price || 0) }
              : c
          )
        );
        return;
      }


      try {
        if (next <= 0) {
          await supabase
            .from("cart_items")
            .delete()
            .eq("id", item.id)
            .eq("user_id", user.id);


          await loadCart(user.id);
          return;
        }


        const stock = Number(item.product?.stock || 0);


        if (next > stock) {
          showNotice(`Only ${stock} available.`);
          return;
        }


        const { error } = await supabase
          .from("cart_items")
          .update({ quantity: next })
          .eq("id", item.id)
          .eq("user_id", user.id);


        if (error) throw error;


        await loadCart(user.id);
      } catch (error) {
        console.error("Quantity:", error);
        showNotice("Could not update quantity.");
      }
    },
    [user, loadCart, showNotice]
  );


  /* =======================================================
     REMOVE CART ITEM
     ======================================================= */


  const removeFromCart = useCallback(
    async (item) => {
      if (!item) return;


      if (!user) {
        setCart((prev) => prev.filter((c) => c.id !== item.id));
        showNotice("Item removed.");
        return;
      }


      try {
        const { error } = await supabase
          .from("cart_items")
          .delete()
          .eq("id", item.id)
          .eq("user_id", user.id);


        if (error) throw error;


        await loadCart(user.id);
        showNotice("Item removed.");
      } catch (error) {
        console.error(error);
        showNotice("Could not remove item.");
      }
    },
    [user, loadCart, showNotice]
  );


  /* =======================================================
     CLEAR CART
     ======================================================= */


  const clearCart = useCallback(async () => {
    if (!user) {
      setCart([]);
      return true;
    }


    try {
      const { error } = await supabase
        .from("cart_items")
        .delete()
        .eq("user_id", user.id);


      if (error) throw error;


      setCart([]);
      return true;
    } catch (error) {
      console.error("Clear cart:", error);
      return false;
    }
  }, [user]);


  /* =======================================================
     GUEST CART — persist to this browser, and keep prices/
     stock fresh against the latest product data once it loads
     ======================================================= */


  useEffect(() => {
    if (user) return; // logged-in customers keep their cart in Supabase, not here
    try {
      localStorage.setItem("shindara-guest-cart", JSON.stringify(cart));
    } catch {}
  }, [cart, user]);


  useEffect(() => {
    if (user || products.length === 0) return;

    setCart((prev) =>
      prev
        .map((item) => {
          const fresh = products.find((p) => p.id === item.product_id);
          if (!fresh) return null; // product no longer exists — drop it
          return {
            ...item,
            product: fresh,
            subtotal: Number(item.quantity || 0) * Number(fresh.price || 0),
          };
        })
        .filter(Boolean)
    );
  }, [products, user]);


  /* =======================================================
     AUTH
     ======================================================= */


  const resetAuthForm = useCallback(() => {
    setAuthError("");
  }, []);


  const handleAuth = useCallback(
    async (event) => {
      event.preventDefault();


      setAuthLoading(true);
      setAuthError("");


      try {
        const email = authEmail.trim().toLowerCase();
        const password = authPassword;


        if (!email || !password) {
          setAuthError("Please enter your email and password.");
          return;
        }


        if (password.length < 6) {
          setAuthError("Password must be at least 6 characters.");
          return;
        }


        if (authMode === "signup") {
          const name = authName.trim();
          const phone = authPhone.trim();


          if (!name || !phone) {
            setAuthError("Please enter your full name and phone number.");
            return;
          }


          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                full_name: name,
                phone,
              },
            },
          });


          if (error) throw error;


          if (data?.user) {
            const { error: profileError } = await supabase
              .from("profiles")
              .upsert({
                id: data.user.id,
                email,
                full_name: name,
                phone,
              });


            if (profileError) {
              console.warn("Profile creation:", profileError);
            }
          }


          if (data?.session) {
            setModal(null);
            showNotice("Welcome to SHINDARA!");
          } else {
            setAuthError(
              "Account created. Please check your email to verify your account."
            );
          }
        } else {
          const { data, error } =
            await supabase.auth.signInWithPassword({
              email,
              password,
            });


          if (error) throw error;


          if (data?.user) {
            setModal(null);
            showNotice("Welcome back!");
          }
        }
      } catch (error) {
        console.error("Auth:", error);


        let message = error?.message || "Something went wrong.";


        if (/invalid login credentials/i.test(message)) {
          message = "Incorrect email or password.";
        }


        setAuthError(message);
      } finally {
        setAuthLoading(false);
      }
    },
    [
      authEmail,
      authPassword,
      authName,
      authPhone,
      authMode,
      showNotice,
    ]
  );


  /* =======================================================
     PASSWORD RESET
     ======================================================= */


  const sendPasswordReset = useCallback(
    async (event) => {
      event.preventDefault();

      const email = authEmail.trim().toLowerCase();

      if (!email) {
        setAuthError("Please enter your email address.");
        return;
      }

      setResetLoading(true);
      setAuthError("");

      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin,
        });

        if (error) throw error;

        setResetSent(true);
      } catch (error) {
        console.error("Password reset:", error);
        setAuthError(error?.message || "Could not send reset email.");
      } finally {
        setResetLoading(false);
      }
    },
    [authEmail]
  );


  const updatePassword = useCallback(
    async (event) => {
      event.preventDefault();

      if (newPassword.length < 6) {
        setNewPasswordError("Password must be at least 6 characters.");
        return;
      }

      setNewPasswordLoading(true);
      setNewPasswordError("");

      try {
        const { error } = await supabase.auth.updateUser({ password: newPassword });

        if (error) throw error;

        setModal(null);
        setNewPassword("");
        showNotice("Password updated. You're signed in.");
      } catch (error) {
        console.error("Password update:", error);
        setNewPasswordError(error?.message || "Could not update password.");
      } finally {
        setNewPasswordLoading(false);
      }
    },
    [newPassword, showNotice]
  );


  /* =======================================================
     GOOGLE LOGIN
     ======================================================= */


  const handleGoogleLogin = useCallback(async () => {
    setAuthLoading(true);
    setAuthError("");


    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
        },
      });


      if (error) throw error;
    } catch (error) {
      console.error(error);
      setAuthError(error?.message || "Google sign-in failed.");
      setAuthLoading(false);
    }
  }, []);


  /* =======================================================
     LOGOUT
     ======================================================= */


  const logout = useCallback(async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error(error);
    }


    setUser(null);
    setProfile(null);
    setCart([]);
    setOrders([]);
    setModal(null);


    showNotice("You have been signed out.");
  }, [showNotice]);


  /* =======================================================
     PAYSTACK SCRIPT
     ======================================================= */


  const loadPaystack = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (typeof window !== "undefined" && window.PaystackPop) {
        resolve(true);
        return;
      }


      const existing = document.querySelector(
        'script[src="https://js.paystack.co/v1/inline.js"]'
      );


      if (existing) {
        let elapsed = 0;


        const interval = setInterval(() => {
          if (window.PaystackPop) {
            clearInterval(interval);
            resolve(true);
          }


          elapsed += 200;


          if (elapsed >= 10000) {
            clearInterval(interval);
            reject(new Error("Paystack took too long to load."));
          }
        }, 200);


        return;
      }


      const script = document.createElement("script");


      script.src = "https://js.paystack.co/v1/inline.js";
      script.async = true;


      script.onload = () => {
        if (window.PaystackPop) {
          resolve(true);
        } else {
          reject(new Error("Paystack loaded but is unavailable."));
        }
      };


      script.onerror = () => {
        reject(
          new Error(
            "Paystack could not load. Check your internet connection and refresh."
          )
        );
      };


      document.head.appendChild(script);
    });
  }, []);


  /* =======================================================
     CREATE ORDER AFTER PAYMENT
     ======================================================= */


  const sendTransactionalEmail = useCallback(async (to, subject, html) => {
    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to, subject, html }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        console.error("Email send failed:", data.error || response.statusText);
      }
    } catch (error) {
      // Never let an email failure affect the actual order/checkout flow.
      console.error("Email send error:", error);
    }
  }, []);


  const buildOrderItemsHtml = useCallback((items) => {
    return items
      .map(
        (item) => `
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid #eee;">${item.product?.name || item.product_name || "Product"} × ${item.quantity}</td>
            <td style="padding:10px 0;border-bottom:1px solid #eee;text-align:right;">${money(
              Number(item.product?.price ?? item.price ?? 0) * Number(item.quantity || 0)
            )}</td>
          </tr>`
      )
      .join("");
  }, []);


  const sendOrderConfirmationEmail = useCallback(
    (order, items) => {
      if (!order.customer_email) return;

      const html = `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#170f28;">
          <div style="background:linear-gradient(135deg,#7c3aed,#ec4899);padding:24px;border-radius:12px 12px 0 0;text-align:center;">
            <h1 style="color:#fff;margin:0;font-size:20px;">Shindara PhoneFlair</h1>
          </div>
          <div style="padding:24px;border:1px solid #eee;border-top:none;border-radius:0 0 12px 12px;">
            <h2 style="font-size:18px;">Thanks, ${order.customer_name}! Your order is confirmed. 🎉</h2>
            <p style="color:#555;font-size:14px;">We've received your payment and we're getting your order ready.</p>
            <p style="font-size:14px;"><strong>Tracking number:</strong> ${order.tracking_number}</p>
            <table style="width:100%;border-collapse:collapse;margin:16px 0;">
              ${buildOrderItemsHtml(items)}
              <tr>
                <td style="padding:10px 0;">Delivery fee</td>
                <td style="padding:10px 0;text-align:right;">${money(order.delivery_fee)}</td>
              </tr>
              <tr>
                <td style="padding:10px 0;font-weight:bold;">Total paid</td>
                <td style="padding:10px 0;text-align:right;font-weight:bold;">${money(order.total)}</td>
              </tr>
            </table>
            <p style="font-size:14px;color:#555;">
              Delivering to: ${order.delivery_address}, ${order.delivery_city}, ${order.delivery_state}
            </p>
            <p style="font-size:13px;color:#888;margin-top:20px;">
              We'll email you again once your order is delivered. Thanks for shopping with Shindara PhoneFlair!
            </p>
          </div>
        </div>`;

      sendTransactionalEmail(
        order.customer_email,
        "Your Shindara PhoneFlair order is confirmed! 🎉",
        html
      );
    },
    [sendTransactionalEmail, buildOrderItemsHtml]
  );


  const saveSuccessfulOrder = useCallback(
    async (paymentReference) => {
      if (!cart.length) {
        throw new Error("Your cart is empty.");
      }


      /* Prevent duplicate order */
      const { data: existingOrder, error: duplicateError } =
        await supabase
          .from("orders")
          .select("*")
          .eq("payment_reference", paymentReference)
          .maybeSingle();


      if (duplicateError) {
        console.warn("Duplicate check:", duplicateError);
      }


      if (existingOrder) {
        await clearCart();
        if (user) await loadOrders(user.id);


        return existingOrder;
      }


      /* Verify stock one more time */
      const productIds = cart.map((item) => item.product_id);


      const { data: latestProducts, error: latestError } =
        await supabase
          .from("products")
          .select("*")
          .in("id", productIds);


      if (latestError) throw latestError;


      for (const item of cart) {
        const latestProduct = latestProducts?.find(
          (product) => product.id === item.product_id
        );


        const stock = Number(latestProduct?.stock || 0);
        const quantity = Number(item.quantity || 0);


        if (!latestProduct || stock < quantity) {
          throw new Error(
            `${item.product?.name || "A product"} is no longer available in the requested quantity.`
          );
        }
      }


      const trackingNumber = generateTrackingNumber();


      const orderPayload = {
        user_id: user ? user.id : null,
        customer_name: checkout.name.trim(),
        customer_phone: checkout.phone.trim(),
        customer_email: checkout.email.trim(),
        delivery_address:
          checkout.deliveryMethod === "pickup"
            ? `Pickup: ${checkout.pickupLocation}`
            : checkout.address.trim(),
        delivery_state: checkout.state,
        delivery_city: checkout.city,
        delivery_fee: Number(deliveryFee),
        total: Number(orderTotal),
        payment_status: "paid",
        payment_reference: paymentReference,
        status: "processing",
        tracking_number: trackingNumber,
        promo_code: promoCode.trim() || null,
      };


      const {
        data: order,
        error: orderError,
      } = await supabase
        .from("orders")
        .insert(orderPayload)
        .select()
        .single();


      if (orderError || !order) {
        throw new Error(
          orderError?.message ||
            `Order could not be saved. Payment reference: ${paymentReference}`
        );
      }


      const orderItems = cart.map((item) => ({
        order_id: order.id,
        product_id: item.product_id,
        product_name: item.product?.name || "Product",
        quantity: Number(item.quantity),
        price: Number(item.product?.price || 0),
        variant: item.variant || null,
      }));


      const {
        error: itemsError,
      } = await supabase
        .from("order_items")
        .insert(orderItems);


      if (itemsError) {
        console.error("Order items:", itemsError);
        throw new Error(
          `Order was created but items could not be saved. Reference: ${paymentReference}. Details: ${itemsError.message}`
        );
      }


      /* Send order confirmation email — best-effort, never blocks checkout */
      sendOrderConfirmationEmail(order, cart);


      /*
       * Reduce stock atomically — a database function checks and
       * decrements in one step, so two near-simultaneous checkouts
       * can't both succeed on the last unit.
       */
      for (const item of cart) {
        const quantity = Number(item.quantity || 0);
        if (quantity <= 0) continue;

        const { error: stockError } = await supabase.rpc("decrement_stock", {
          p_product_id: item.product_id,
          p_qty: quantity,
        });

        if (stockError) {
          console.error("Stock decrement:", stockError);
          // Payment already succeeded and the order already exists —
          // don't fail the whole checkout over a stock-sync issue.
          // Worst case, stock just doesn't drop for this item and
          // shows correctly (or as 0) once someone checks it.
        }
      }


      /* Only clear cart after order + items have been saved */
      await clearCart();
      setPromoCode("");


      if (user) {
        await Promise.all([
          loadOrders(user.id),
          loadProducts(),
        ]);
      } else {
        await loadProducts();
      }


      return order;
    },
    [
      user,
      cart,
      checkout,
      cartTotal,
      deliveryFee,
      orderTotal,
      promoCode,
      clearCart,
      loadOrders,
      loadProducts,
      sendOrderConfirmationEmail,
    ]
  );


  /* =======================================================
     PAYMENT SUCCESS
     ======================================================= */


  const handlePaymentSuccess = useCallback(
    async (response) => {
      const reference =
        response?.reference ||
        response?.trxref ||
        "";


      if (!reference) {
        setProcessing(false);
        setCheckoutError(
          "Payment completed but no payment reference was returned. Please contact us."
        );
        return;
      }


      try {
        setCheckoutError("Confirming your payment...");


        const order = await saveSuccessfulOrder(reference);


        setSelectedOrder(order);
        setProcessing(false);
        setCheckoutError("");
        setModal("success");
        navigate("/");


        showNotice("Payment successful! Your order is confirmed.");
      } catch (error) {
        console.error("Payment order:", error);


        setProcessing(false);


        setCheckoutError(
          `Payment was received, but your order could not be completed automatically. Payment reference: ${reference}. Details: ${error?.message || "unknown error"}`
        );
      }
    },
    [saveSuccessfulOrder, showNotice, navigate]
  );


  /* =======================================================
     PAYMENT CLOSED
     ======================================================= */


  const handlePaymentClose = useCallback(() => {
    if (!processing) return;


    setProcessing(false);
    setCheckoutError("Payment window was closed.");
  }, [processing]);


  /* =======================================================
     START PAYMENT
     ======================================================= */


  const handlePayment = useCallback(
    async (event) => {
      event.preventDefault();
      navigate("/cart", { replace: true });
      return;


      if (processing) return;


      if (!cart.length) {
        setCheckoutError("Your cart is empty.");
        return;
      }


      const required = [
        ["name", "full name"],
        ["phone", "phone number"],
        ["email", "email"],
        ["state", checkout.deliveryMethod === "pickup" ? "pickup location state" : "state"],
        ["city", checkout.deliveryMethod === "pickup" ? "pickup location" : "city"],
      ];


      for (const [field, label] of required) {
        if (!String(checkout[field] || "").trim()) {
          setCheckoutError(`Please enter your ${label}.`);
          return;
        }
      }

      if (checkout.deliveryMethod === "delivery" && !checkout.address.trim()) {
        setCheckoutError("Please enter your delivery address.");
        return;
      }

      if (checkout.deliveryMethod === "pickup" && !checkout.pickupLocation) {
        setCheckoutError("Please choose a pickup location.");
        return;
      }


      if (!/^\S+@\S+\.\S+$/.test(checkout.email.trim())) {
        setCheckoutError("Please enter a valid email address.");
        return;
      }


      const phoneDigits = checkout.phone.replace(/\D/g, "");


      if (phoneDigits.length < 10) {
        setCheckoutError("Please enter a valid Nigerian phone number.");
        return;
      }


      /* Fresh stock validation */
      try {
        const ids = cart.map((item) => item.product_id);


        const { data: freshProducts, error } = await supabase
          .from("products")
          .select("*")
          .in("id", ids);


        if (error) throw error;


        for (const item of cart) {
          const fresh = freshProducts?.find(
            (product) => product.id === item.product_id
          );


          if (
            !fresh ||
            Number(fresh.stock || 0) < Number(item.quantity || 0)
          ) {
            setCheckoutError(
              `${item.product?.name || "A product"} does not have enough stock.`
            );


            if (user) await loadCart(user.id);
            return;
          }
        }
      } catch (error) {
        console.error("Stock check:", error);
        setCheckoutError(
          "Could not verify stock. Please refresh and try again."
        );
        return;
      }


      /* Save delivery address to profile for next time, if requested —
         only applies to signed-in customers; best-effort, never blocks
         checkout if it fails */
      if (saveAddress && user) {
        try {
          await supabase.from("profiles").upsert({
            id: user.id,
            email: user.email || "",
            full_name: checkout.name.trim(),
            phone: checkout.phone.trim(),
            address: checkout.address.trim(),
            state: checkout.state,
            city: checkout.city,
          });
          setHasSavedAddress(true);
        } catch (error) {
          console.error("Save address:", error);
        }
      }


      setProcessing(true);
      setCheckoutError("Opening secure payment...");


      try {
        await loadPaystack();


        if (!window.PaystackPop) {
          throw new Error(
            "Paystack is unavailable. Please refresh and try again."
          );
        }


        const reference =
          `SHP-${(user?.id || "guest").slice(0, 8)}-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 7)
            .toUpperCase()}`;


        const amount = Math.round(Number(orderTotal) * 100);


        if (!amount || amount <= 0) {
          throw new Error("Invalid payment amount.");
        }


        const config = {
          key: PAYSTACK_KEY,
          email: checkout.email.trim(),
          amount,
          currency: "NGN",
          ref: reference,


          metadata: {
            custom_fields: [
              {
                display_name: "Customer Name",
                variable_name: "customer_name",
                value: checkout.name.trim(),
              },
              {
                display_name: "Customer Phone",
                variable_name: "customer_phone",
                value: checkout.phone.trim(),
              },
              {
                display_name: "Delivery State",
                variable_name: "delivery_state",
                value: checkout.state,
              },
              {
                display_name: "Delivery City",
                variable_name: "delivery_city",
                value: checkout.city,
              },
              {
                display_name: "User ID",
                variable_name: "user_id",
                value: user?.id || "guest",
              },
            ],
          },


          callback: (response) => {
            handlePaymentSuccess(response);
          },


          onClose: () => {
            handlePaymentClose();
          },
        };


        const handler = window.PaystackPop.setup(config);


        if (!handler) {
          throw new Error("Paystack could not initialize.");
        }


        setCheckoutError("");


        handler.openIframe();
      } catch (error) {
        console.error("Paystack:", error);


        setProcessing(false);


        setCheckoutError(
          error?.message ||
            "Payment could not be started. Please refresh the page and try again."
        );
      }
    },
    [
      processing,
      user,
      cart,
      checkout,
      cartTotal,
      orderTotal,
      navigate,
      loadCart,
      loadPaystack,
      handlePaymentSuccess,
      handlePaymentClose,
    ]
  );


  /* =======================================================
     PROFILE SAVE
     ======================================================= */


  const saveProfile = useCallback(async () => {
    if (!user) return;


    const fullName = profile?.full_name?.trim() || "";
    const phone = profile?.phone?.trim() || "";


    if (!fullName || !phone) {
      showNotice("Please enter your full name and phone number.");
      return;
    }


    try {
      const { error } = await supabase
        .from("profiles")
        .upsert({
          id: user.id,
          email: user.email || "",
          full_name: fullName,
          phone,
        });


      if (error) throw error;


      await supabase.auth.updateUser({
        data: {
          full_name: fullName,
          phone,
        },
      });


      setCheckout((previous) => ({
        ...previous,
        name: fullName,
        phone,
        email: user.email || previous.email,
      }));


      await loadProfile(user.id);


      showNotice("Profile updated successfully.");
    } catch (error) {
      console.error("Save profile:", error);
      showNotice("Could not update your profile.");
    }
  }, [user, profile, loadProfile, showNotice]);


  /* =======================================================
     FILTERED PRODUCTS
     ======================================================= */


  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();


    return products.filter((product) => {
      const matchesCategory = categoryMatches(product, category);


      const searchable = [
        product?.name,
        product?.description,
        product?.category,
      ]
        .map((value) => String(value || "").toLowerCase())
        .join(" ");


      const matchesSearch =
        !query || searchable.includes(query);


      return matchesCategory && matchesSearch;
    });
  }, [products, category, search]);


  const sortedProducts = useMemo(() => {
    const list = [...filteredProducts];

    if (sortBy === "price-asc") {
      list.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    } else if (sortBy === "newest") {
      list.sort(
        (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
      );
    }

    return list;
  }, [filteredProducts, sortBy]);


  /* =======================================================
     GRID SKELETON — brief "loading" feel when the customer
     switches category, searches, or changes the sort order
     ======================================================= */


  const isFirstFilterRun = useRef(true);

  useEffect(() => {
    if (isFirstFilterRun.current) {
      isFirstFilterRun.current = false;
      return;
    }

    setGridLoading(true);
    const timer = setTimeout(() => setGridLoading(false), 400);
    return () => clearTimeout(timer);
  }, [category, search, sortBy]);


  /* =======================================================
     LOG SEARCHES THAT RETURN NOTHING
     (fires 1.2s after typing stops, and only once per unique
     query per session, so we don't spam the table)
     ======================================================= */


  const searchLogTimer = useRef(null);
  const lastLoggedSearch = useRef("");

  useEffect(() => {
    const query = search.trim();

    if (searchLogTimer.current) clearTimeout(searchLogTimer.current);

    if (!query || sortedProducts.length > 0) return;

    searchLogTimer.current = setTimeout(async () => {
      if (lastLoggedSearch.current === query.toLowerCase()) return;
      lastLoggedSearch.current = query.toLowerCase();

      try {
        await supabase.from("search_logs").insert({ query });
      } catch (error) {
        console.error("Search log:", error);
      }
    }, 1200);

    return () => {
      if (searchLogTimer.current) clearTimeout(searchLogTimer.current);
    };
  }, [search, sortedProducts.length]);


  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [products, wishlist]
  );


  const trendingProducts = useMemo(() => products.slice(0, 8), [products]);
const heroProduct = useMemo(
  () => products.find((p) => getProductImage(p) && Number(p.stock || 0) > 0),
  [products]
);
  const photoReviews = useMemo(
    () => reviews.filter((r) => r.photo_url).slice(0, 8),
    [reviews]
  );


  const reviewsByProduct = useMemo(() => {
    const map = {};
    reviews.forEach((review) => {
      if (!map[review.product_id]) map[review.product_id] = [];
      map[review.product_id].push(review);
    });
    return map;
  }, [reviews]);


  const getProductRatingSummary = useCallback(
    (productId) => {
      const list = reviewsByProduct[productId] || [];
      if (list.length === 0) return { average: 0, count: 0 };
      const total = list.reduce((sum, r) => sum + Number(r.rating || 0), 0);
      return { average: total / list.length, count: list.length };
    },
    [reviewsByProduct]
  );


  const myReviewFor = useCallback(
    (productId) => {
      if (!user) return null;
      return reviews.find((r) => r.product_id === productId && r.user_id === user.id) || null;
    },
    [reviews, user]
  );


  const canReviewProduct = useCallback(
    (productId) => {
      if (!user) return false;
      if (myReviewFor(productId)) return false;
      return orders.some(
        (order) =>
          order.status === "delivered" &&
          (order.items || []).some((item) => item.product_id === productId)
      );
    },
    [user, orders, myReviewFor]
  );


  /* =======================================================
     FORMAT DATE
     ======================================================= */


  const formatDate = useCallback((date) => {
    if (!date) return "—";


    try {
      return new Date(date).toLocaleString("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
      });
    } catch {
      return String(date);
    }
  }, []);


  /* =======================================================
     TRACKING STEP
     ======================================================= */


  const getTrackingStep = useCallback((order) => {
    const payment = String(
      order?.payment_status || "pending"
    ).toLowerCase();


    const rawStatus = order?.order_status || order?.status || "pending";
    const status = String(rawStatus).toLowerCase().replace(/[\s-]+/g, "_");


    if (order?.order_status) {
      return {
        whatsapp_order_received: 0,
        confirmed: 1,
        payment_pending: 1,
        payment_confirmed: 1,
        processing: 2,
        shipped: 3,
        in_transit: 3,
        out_for_delivery: 4,
        delivered: 5,
        cancelled: 0,
      }[status] ?? 0;
    }


    if (payment !== "paid") return 0;


    if (
      ["pending", "paid", "confirmed"].includes(status)
    ) {
      return 1;
    }


    if (status === "processing") return 2;
    if (status === "shipped") return 3;
    if (status === "in_transit") return 3;
    if (status === "out_for_delivery") return 4;
    if (status === "delivered") return 5;


    return 2;
  }, []);


  /* =======================================================
     SCROLL
     ======================================================= */


  const scrollToSection = useCallback((id) => {
    setMobileMenu(false);


    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        document
          .getElementById(id)
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
      }, 150);
      return;
    }


    setTimeout(() => {
      document
        .getElementById(id)
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 50);
  }, [location.pathname, navigate]);


  /* =======================================================
     OPEN CHECKOUT
     ======================================================= */


  const openCheckout = useCallback(() => {
    if (!cart.length) {
      showNotice("Your cart is empty.");
      return;
    }

    setWhatsAppDraft(cart);
    setWhatsAppCustomer({
      name: profile?.full_name || user?.user_metadata?.full_name || "",
      phone: profile?.phone || "",
    });
    setWhatsAppOrder(null);
    setModal("whatsappOrder");
  }, [cart, profile, user, showNotice]);


  const saveWhatsAppOrder = useCallback(async () => {
    const customerName = whatsAppCustomer.name.trim();
    const customerPhone = whatsAppCustomer.phone.trim();
    if (!customerName || !customerPhone) {
      showNotice("Enter your name and phone number to continue.");
      return;
    }

    const phoneDigits = customerPhone.replace(/\D/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 13) {
      showNotice("Enter a valid Nigerian phone number.");
      return;
    }
    const normalizedPhone = phoneDigits.startsWith("234")
      ? `+${phoneDigits}`
      : `+234${phoneDigits.startsWith("0") ? phoneDigits.slice(1) : phoneDigits}`;

    setProcessing(true);
    try {
      const { data, error } = await supabase.rpc("create_whatsapp_order", {
        p_customer_id: user?.id || null,
        p_customer_name: customerName,
        p_customer_phone: normalizedPhone,
        p_customer_email: user?.email || null,
        p_items: whatsAppDraft.map((item) => ({
          product_id: item.product_id,
          quantity: Number(item.quantity || 1),
          variant: item.variant || null,
        })),
      });
      if (error) throw error;

      setWhatsAppOrder(data);
      if (user) await loadOrders(user.id);
      await loadProducts();
    } catch (error) {
      console.error("WhatsApp order:", error);
      showNotice(error?.message || "Could not save your order. Please try again.");
    } finally {
      setProcessing(false);
    }
  }, [whatsAppCustomer, whatsAppDraft, user, loadOrders, loadProducts, showNotice]);


  /* =======================================================
     BUY NOW — starts a WhatsApp order for this product only
     ======================================================= */


  const buyNow = useCallback(
    async (product, options = {}) => {
      const qty = Math.max(1, Number(options.quantity) || 1);
      const variant = options.variant || null;
      const stock = Number(product?.stock || 0);

      if (stock <= 0) {
        await requestStockNotify(product);
        return;
      }

      setWhatsAppDraft([{
        product_id: product.id,
        product,
        variant,
        quantity: qty,
        subtotal: qty * Number(product.price || 0),
      }]);
      setWhatsAppCustomer({
        name: profile?.full_name || user?.user_metadata?.full_name || "",
        phone: profile?.phone || "",
      });
      setWhatsAppOrder(null);
      setModal("whatsappOrder");
    },
    [profile, user, requestStockNotify]
  );


  /* =======================================================
     LOADING SCREEN
     ======================================================= */


  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-glow" />

        <div className="loading-mark-wrap">
          {siteSettings.logo_url ? (
            <img className="loading-logo" src={siteSettings.logo_url} alt="Shindara PhoneFlair" />
          ) : (
            <div className="loading-mark">◆</div>
          )}
        </div>

        <div className="loading-brand">
          <strong>Shindara</strong>
          <span>PHONEFLAIR</span>
        </div>

        <div className="loading-underline" />

        <p>Preparing your shopping experience...</p>
      </div>
    );
  }


  if (isCheckoutRoute) return <Navigate to="/cart" replace />;


  /* =======================================================
     RENDER
     ======================================================= */


  return (
    const chatWhatsAppHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  routedProductId && selectedProduct
    ? `Hi! I have a question about "${selectedProduct.name}" (${money(selectedProduct.price)}) on Shindara PhoneFlair.`
    : "Hi! I have a question about Shindara PhoneFlair."
)}`;
    <div className="app">

      {/* ===================================================
          ANNOUNCEMENT
          =================================================== */}

      <div className="announcement">
        <div className="announcement-track">
          <span>{siteSettings.tagline || "Premium phone accessories are screaming here."}</span>
          <span aria-hidden="true">{siteSettings.tagline || "Premium phone accessories are screaming here."}</span>
        </div>
      </div>

      {/* ===================================================
          HEADER
          =================================================== */}

      <header className="header">
        <button className="logo" onClick={() => scrollToSection("top")} aria-label="Shindara home">
          {siteSettings.logo_url ? (
            <img className="logo-image" src={siteSettings.logo_url} alt="Shindara PhoneFlair" />
          ) : (
            <span className="logo-symbol">◆</span>
          )}
          <span className="logo-copy">
            <strong>Shindara</strong>
            <small>PHONEFLAIR</small>
          </span>
        </button>

        <nav className={`nav ${mobileMenu ? "nav-open" : ""}`}>
          <button
            className="desktop-only"
            onClick={() => {
              setMobileMenu(false);
              scrollToSection("top");
            }}
          >
            Home
          </button>

          <button
            className="desktop-only"
            onClick={() => {
              setMobileMenu(false);
              scrollToSection("shop");
            }}
          >
            Shop
          </button>

          <button
            className="desktop-only"
            onClick={() => {
              setMobileMenu(false);
              navigate("/categories");
            }}
          >
            Categories
          </button>

          {user && (
            <button
              onClick={() => {
                setMobileMenu(false);
                setModal("orders");
              }}
            >
              Orders
            </button>
          )}

          {user && (
            <button
              onClick={() => {
                setMobileMenu(false);
                setModal("wishlist");
              }}
            >
              Wishlist
            </button>
          )}
        </nav>

        <form
          className="header-search header-search-open"
          onSubmit={(event) => {
            event.preventDefault();
            if (location.pathname !== "/") navigate("/");
            scrollToSection("shop");
          }}
        >
          <span><Icon name="search" size={18} /></span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products, brands and more"
          />
        </form>

        <div className="header-actions">
          <button
            className="header-account desktop-only"
            onClick={() => {
              if (user) {
                setModal("settings");
              } else {
                setAuthMode("login");
                resetAuthForm();
                setModal("auth");
              }
            }}
          >
            <span className="header-account-icon"><Icon name="user" /></span>
            <span className="account-label">
              {user ? profile?.full_name?.split(" ")[0] || "Account" : "Sign in"}
            </span>
          </button>

          <button
            className={`header-cart ${cartBounce ? "cart-bounce" : ""}`}
            onClick={() => navigate("/cart")}
            aria-label="Shopping cart"
          >
            <span className="cart-icon"><Icon name="cart" /></span>
            <span className="cart-label">Cart</span>
            {cartCount > 0 && (
              <b className={`cart-count ${cartBounce ? "count-pop" : ""}`}>{cartCount}</b>
            )}
          </button>

          <button
            className="menu-button"
            onClick={() => setMobileMenu((value) => !value)}
            aria-label="Menu"
          >
            {mobileMenu ? "×" : <Icon name="menu" />}
          </button>
        </div>
      </header>

      <main>

        {routedProductId && selectedProduct ? (

        <div className="product-page">

          <button className="product-page-back" onClick={() => navigate(-1)}>
            ← Back
          </button>

          <div className="product-modal">
            {(() => {
              const allImages = [getProductImage(selectedProduct), ...(selectedProduct.images || [])].filter(Boolean);
              const activeImage = allImages[Math.min(galleryIndex, Math.max(allImages.length - 1, 0))] || "";

              return (
                <div className="product-modal-image">
                  <div
                    className="product-modal-image-frame product-carousel"
                    key={selectedProduct.id}
                    ref={galleryScrollRef}
                    onScroll={(event) => {
                      const frame = event.currentTarget;
                      const index = Math.round(frame.scrollLeft / Math.max(frame.clientWidth, 1));
                      if (index !== galleryIndex) setGalleryIndex(index);
                    }}
                  >
                    {allImages.length > 0 ? (
                      allImages.map((url, index) => (
                        <img
                          key={url + index}
                          src={url}
                          alt={`${selectedProduct.name} ${index + 1}`}
                          className="product-carousel-slide"
                        />
                      ))
                    ) : (
                      <div className="product-placeholder large">
                        <span>S</span>
                      </div>
                    )}
                  </div>

                  {allImages.length > 1 && (
                    <div className="product-carousel-dots">
                      {allImages.map((_, index) => (
                        <button
                          key={index}
                          type="button"
                          className={index === galleryIndex ? "active" : ""}
                          aria-label={`Photo ${index + 1}`}
                          onClick={() => {
                            setGalleryIndex(index);
                            const frame = galleryScrollRef.current;
                            if (frame) {
                              frame.scrollTo({ left: index * frame.clientWidth, behavior: "smooth" });
                            }
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="product-modal-content">
              <span className="modal-kicker">{selectedProduct.category || "Shindara product"}</span>
              <h2>{selectedProduct.name}</h2>

              {(() => {
                const summary = getProductRatingSummary(selectedProduct.id);
                return (
                  <div className="modal-rating-summary">
                    <span className="stars">
                      {"★".repeat(Math.round(summary.average))}
                      {"☆".repeat(5 - Math.round(summary.average))}
                    </span>
                    <span>
                      {summary.count > 0
                        ? `${summary.average.toFixed(1)} (${summary.count} review${summary.count !== 1 ? "s" : ""})`
                        : "No reviews yet"}
                    </span>
                  </div>
                );
              })()}

              <p className="product-modal-description">
                {selectedProduct.description || "Premium tech essential designed for everyday use."}
              </p>
              <div className="product-modal-price">{money(selectedProduct.price)}</div>

              <div className="product-modal-stock">
                <span>Availability</span>
                <strong>
                  {Number(selectedProduct.stock || 0) > 0
                    ? `${selectedProduct.stock} available`
                    : "Sold out"}
                </strong>
              </div>

              {selectedProduct.variants && selectedProduct.variants.length > 0 && (
                <div className="product-variant-picker">
                  <span className="product-variant-label">Color / Option</span>
                  <div className="product-variant-swatches">
                    {selectedProduct.variants.map((v) => (
                      <button
                        key={v}
                        type="button"
                        className={`product-variant-chip ${selectedVariant === v ? "active" : ""}`}
                        onClick={() => setSelectedVariant(v)}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {Number(selectedProduct.stock || 0) > 0 && (
                <div className="product-quantity-picker">
                  <span className="product-variant-label">Quantity</span>
                  <div className="quantity">
                    <button
                      type="button"
                      onClick={() => setProductQuantity((q) => Math.max(1, q - 1))}
                    >
                      −
                    </button>
                    <span>{productQuantity}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setProductQuantity((q) =>
                          Math.min(Number(selectedProduct.stock || 1), q + 1)
                        )
                      }
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              <div className="product-buy-buttons">
                <button
                  className="btn-secondary"
                  onClick={async () => {
                    if (Number(selectedProduct.stock || 0) <= 0) {
                      await requestStockNotify(selectedProduct);
                      return;
                    }
                    const ok = await addToCart(selectedProduct, {
                      quantity: productQuantity,
                      variant: selectedVariant,
                    });
                    if (ok) celebrateAdd(selectedProduct.id);
                  }}
                >
                  {Number(selectedProduct.stock || 0) > 0 ? "Add to Cart" : "🔔 Notify me"}
                </button>

                {Number(selectedProduct.stock || 0) > 0 && (
                  <button
                    className="btn-primary"
                    onClick={() => buyNow(selectedProduct, { quantity: productQuantity, variant: selectedVariant })}
                  >
                    Order on WhatsApp
                  </button>
                )}
              </div>

              <div className="product-trust-strip">
                <span>💬 WhatsApp ordering</span>
                <span>🚚 Fast delivery</span>
                <span>↩ Easy returns</span>
              </div>
            </div>
          </div>
          {(() => {
            const related = products
              .filter(
                (p) =>
                  p.id !== selectedProduct.id &&
                  normalizeCategory(p.category) === normalizeCategory(selectedProduct.category)
              )
              .slice(0, 4);

            if (related.length === 0) return null;

            return (
              <div className="related-section">
                <div className="settings-block-title">You may also like</div>
                <div className="related-scroll">
                  {related.map((product) => {
                    const image = getProductImage(product);
                    return (
                      <button
                        className="related-card"
                        key={product.id}
                        onClick={() => navigate(`/product/${product.id}`)}
                      >
                        <div className="related-card-image">
                          {image ? (
                            <img src={image} alt={product.name} />
                          ) : (
                            <div className="product-placeholder">
                              <span>S</span>
                            </div>
                          )}
                        </div>
                        <span className="related-card-name">{product.name}</span>
                        <strong className="related-card-price">{money(product.price)}</strong>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}


          <div className="reviews-section">
            <div className="settings-block-title">Ratings &amp; reviews</div>

            {(() => {
              const summary = getProductRatingSummary(selectedProduct.id);
              if (summary.count === 0) return null;
              return (
                <div className="reviews-summary-header">
                  <strong className="reviews-summary-number">{summary.average.toFixed(1)}</strong>
                  <div>
                    <span className="reviews-summary-stars">
                      {"★".repeat(Math.round(summary.average))}
                      {"☆".repeat(5 - Math.round(summary.average))}
                    </span>
                    <span className="reviews-summary-count">
                      {summary.count} review{summary.count !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
              );
            })()}

            {(() => {
              const myReview = myReviewFor(selectedProduct.id);
              const eligible = canReviewProduct(selectedProduct.id);

              if (myReview && !reviewFormOpen) {
                return (
                  <div className="my-review-card">
                    <div className="review-stars">{"★".repeat(myReview.rating)}{"☆".repeat(5 - myReview.rating)}</div>
                    {myReview.comment && <p>{myReview.comment}</p>}
                    <button
                      className="btn-text"
                      onClick={() => {
                        setReviewRating(myReview.rating);
                        setReviewComment(myReview.comment || "");
                        setReviewPhotoUrl(myReview.photo_url || "");
                        setReviewFormOpen(true);
                      }}
                    >
                      Edit your review
                    </button>
                  </div>
                );
              }

              if ((eligible || (myReview && reviewFormOpen))) {
                return (
                  <div className="review-form">
                    <div className="star-picker">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          className={n <= reviewRating ? "active" : ""}
                          onClick={() => setReviewRating(n)}
                          aria-label={`${n} star${n !== 1 ? "s" : ""}`}
                        >
                          {n <= reviewRating ? "★" : "☆"}
                        </button>
                      ))}
                    </div>

                    <textarea
                      rows="3"
                      value={reviewComment}
                      onChange={(event) => setReviewComment(event.target.value)}
                      placeholder="What did you think of this product? (optional)"
                    />

                    <div className="review-photo-upload">
                      {reviewPhotoUrl ? (
                        <div className="review-photo-preview">
                          <img src={reviewPhotoUrl} alt="Your review" />
                          <button type="button" onClick={() => setReviewPhotoUrl("")} aria-label="Remove photo">
                            ×
                          </button>
                        </div>
                      ) : (
                        <label className="btn-secondary review-photo-btn">
                          {reviewPhotoUploading ? "Uploading..." : "+ Add a photo (optional)"}
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            disabled={reviewPhotoUploading}
                            onChange={(event) => uploadReviewPhoto(event.target.files?.[0])}
                          />
                        </label>
                      )}
                    </div>

                    <button
                      className="btn-primary"
                      disabled={reviewSaving || reviewPhotoUploading}
                      onClick={async () => {
                        const ok = await submitReview(selectedProduct.id);
                        if (ok) setReviewFormOpen(false);
                      }}
                    >
                      {reviewSaving ? "Saving..." : "Submit review"}
                    </button>
                  </div>
                );
              }

              if (user) {
                return (
                  <p className="admin-hint">
                    You can review this product once your order for it is marked delivered.
                  </p>
                );
              }

              return null;
            })()}

            <div className="review-list">
              {(reviewsByProduct[selectedProduct.id] || []).map((review) => (
                <div className="review-row" key={review.id}>
                  <div className="review-row-head">
                    <span className="review-stars">
                      {"★".repeat(review.rating)}
                      {"☆".repeat(5 - review.rating)}
                    </span>
                    <strong>{review.customer_name}</strong>
                    <span className="review-date">{formatDate(review.created_at)}</span>
                  </div>
                  {review.comment && <p>{review.comment}</p>}
                  {review.photo_url && (
                    <img className="review-photo" src={review.photo_url} alt="Customer review" />
                  )}
                </div>
              ))}

              {(reviewsByProduct[selectedProduct.id] || []).length === 0 && (
                <p className="admin-hint">Be the first to review this product.</p>
              )}
            </div>
          </div>

        </div>

        ) : isCartRoute ? (

        <div className="cart-page">

          <button className="product-page-back" onClick={() => navigate(-1)}>
            ← Back
          </button>

          <div className="modal-head">
            <span className="modal-kicker">Your cart</span>
            <h2>Shopping cart.</h2>
            <p>
              {cartCount} item{cartCount !== 1 ? "s" : ""} selected.
            </p>
          </div>

          {cartLoading ? (
            <div className="modal-empty">
              <div className="mini-spinner" />
              <p>Loading your cart...</p>
            </div>
          ) : cart.length === 0 ? (
            <div className="modal-empty">
              <svg className="empty-bag" viewBox="0 0 48 48" fill="none">
                <path d="M14 16h20l-1.5 22a3 3 0 01-3 2.8H18.5a3 3 0 01-3-2.8L14 16z" stroke="var(--gold)" strokeWidth="2" strokeLinejoin="round" />
                <path d="M18 16v-3a6 6 0 0112 0v3" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <h3>Your cart is empty.</h3>
              <p>Find something you love and add it here.</p>
              <button
                className="btn-primary"
                onClick={() => navigate("/")}
              >
                Continue shopping
              </button>
            </div>
          ) : (
            <>
              <div className="cart-list">
                {cart.map((item) => (
                  <div className="cart-item" key={item.id}>
                    <div className="cart-item-image">
                      {getProductImage(item.product) ? (
                        <img src={getProductImage(item.product)} alt={item.product?.name || ""} />
                      ) : (
                        <span>S</span>
                      )}
                    </div>

                    <div className="cart-item-info">
                      <span>{item.product?.category || "Shindara"}</span>
                      <h4>{item.product?.name}</h4>
                      {item.variant && <small className="cart-item-variant">{item.variant}</small>}
                      <strong>{money(item.product?.price)}</strong>
                    </div>

                    <div className="cart-item-controls">
                      <div className="quantity">
                        <button onClick={() => updateQuantity(item, -1)}>−</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item, 1)}>+</button>
                      </div>

                      <strong>{money(item.subtotal)}</strong>

                      <button className="remove" onClick={() => removeFromCart(item)}>
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-summary">
                <div>
                  <span>Items</span>
                  <strong>{cartCount}</strong>
                </div>
                <div className="cart-grand-total">
                  <span>Subtotal</span>
                  <strong>{money(cartTotal)}</strong>
                </div>
              </div>

              <p className="checkout-note">Confirm availability and delivery details with us on WhatsApp.</p>

              <button className="btn-primary full" onClick={openCheckout}>
                Order Cart on WhatsApp
              </button>
            </>
          )}

        </div>

        ) : isCheckoutRoute ? (

        <div className="checkout-page">

          <button
            className="product-page-back"
            onClick={() => {
              if (!processing) navigate("/cart");
            }}
            disabled={processing}
          >
            ← Back to cart
          </button>

          <div className="modal-head">
            <span className="modal-kicker">Secure checkout</span>
            <h2>Where should we deliver?</h2>
            <p>Enter your details below and complete payment securely.</p>
          </div>

          <div className="checkout-step-bar">
            <div className="checkout-step active">
              <span className="checkout-step-dot">1</span>
              <span>Address</span>
            </div>
            <div className="checkout-step-line" />
            <div className="checkout-step">
              <span className="checkout-step-dot">2</span>
              <span>Payment</span>
            </div>
            <div className="checkout-step-line" />
            <div className="checkout-step">
              <span className="checkout-step-dot">3</span>
              <span>Review</span>
            </div>
          </div>

          {checkoutError && (
            <div className={`message ${/successful|confirmed/i.test(checkoutError) ? "success" : "error"}`}>
              {checkoutError}
            </div>
          )}

          <form onSubmit={handlePayment}>
            <div className="checkout-section-title">
              <span>1</span>
              Customer details
            </div>

            <div className="checkout-grid">
              <div className="field">
                <label>Full name</label>
                <input
                  value={checkout.name}
                  onChange={(event) =>
                    setCheckout((previous) => ({ ...previous, name: event.target.value }))
                  }
                  placeholder="Your full name"
                  required
                  disabled={processing}
                />
              </div>

              <div className="field">
                <label>Phone number</label>
                <input
                  value={checkout.phone}
                  onChange={(event) =>
                    setCheckout((previous) => ({ ...previous, phone: event.target.value }))
                  }
                  placeholder="08012345678"
                  inputMode="tel"
                  required
                  disabled={processing}
                />
              </div>

              <div className="field field-full">
                <label>Email address</label>
                <input
                  type="email"
                  value={checkout.email}
                  onChange={(event) =>
                    setCheckout((previous) => ({ ...previous, email: event.target.value }))
                  }
                  placeholder="you@example.com"
                  required
                  disabled={processing}
                />
              </div>
            </div>

            <div className="checkout-section-title">
              <span>2</span>
              Delivery options
            </div>

            <div className="delivery-methods">
              <label className={`delivery-method-card ${checkout.deliveryMethod === "delivery" ? "active" : ""}`}>
                <input
                  type="radio"
                  name="delivery-method"
                  value="delivery"
                  checked={checkout.deliveryMethod === "delivery"}
                  onChange={() => setCheckout((previous) => ({ ...previous, deliveryMethod: "delivery", pickupLocation: "" }))}
                  disabled={processing}
                />
                <span>
                  <strong>Home delivery</strong>
                  <small>Delivered to your address</small>
                </span>
              </label>
              <label className={`delivery-method-card ${checkout.deliveryMethod === "pickup" ? "active" : ""}`}>
                <input
                  type="radio"
                  name="delivery-method"
                  value="pickup"
                  checked={checkout.deliveryMethod === "pickup"}
                  onChange={() => setCheckout((previous) => ({ ...previous, deliveryMethod: "pickup", address: "" }))}
                  disabled={processing}
                />
                <span>
                  <strong>Pickup location</strong>
                  <small>Collect from a Shindara hub</small>
                </span>
              </label>
            </div>

            {checkout.deliveryMethod === "pickup" ? (
              <div className="checkout-grid">
                <div className="field field-full">
                  <label>Choose a pickup location</label>
                  <select
                    value={checkout.pickupLocation}
                    onChange={(event) => {
                      const location = PICKUP_LOCATIONS.find((item) => item.name === event.target.value);
                      setCheckout((previous) => ({
                        ...previous,
                        pickupLocation: event.target.value,
                        state: location?.state || "",
                        city: location?.city || "",
                      }));
                    }}
                    required
                    disabled={processing}
                  >
                    <option value="">Select a pickup hub</option>
                    {PICKUP_LOCATIONS.map((location) => (
                      <option value={location.name} key={location.name}>
                        {location.name} - {location.city}
                      </option>
                    ))}
                  </select>
                </div>
                {checkout.pickupLocation && (
                  <div className="delivery-estimate field-full">
                    <strong>{PICKUP_LOCATIONS.find((item) => item.name === checkout.pickupLocation)?.address}</strong>
                    <span>{deliveryEstimate.label}</span>
                  </div>
                )}
              </div>
            ) : hasSavedAddress && !editingAddress ? (
              <div className="saved-address-card">
                <div className="saved-address-info">
                  <strong>{checkout.name || "Delivery address"}</strong>
                  <span>{checkout.phone}</span>
                  <span>{checkout.address}</span>
                  <span>
                    {checkout.city}, {checkout.state}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn-text"
                  onClick={() => setEditingAddress(true)}
                  disabled={processing}
                >
                  Change
                </button>
              </div>
            ) : (
              <>
                <div className="checkout-grid">
                  <div className="field">
                    <label>State</label>
                    <select
                      value={checkout.state}
                      onChange={(event) =>
                        setCheckout((previous) => ({
                          ...previous,
                          state: event.target.value,
                          city: "",
                        }))
                      }
                      required
                      disabled={processing}
                    >
                      <option value="">Select your state</option>
                      {Object.keys(NIGERIA_LOCATIONS)
                        .sort((a, b) => a.localeCompare(b))
                        .map((state) => (
                          <option value={state} key={state}>
                            {state}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="field">
                    <label>City / LGA</label>
                    <select
                      value={checkout.city}
                      onChange={(event) =>
                        setCheckout((previous) => ({ ...previous, city: event.target.value }))
                      }
                      required
                      disabled={processing || !checkout.state}
                    >
                      <option value="">
                        {checkout.state ? "Select city / LGA" : "Select state first"}
                      </option>
                      {(NIGERIA_LOCATIONS[checkout.state] || [])
                        .slice()
                        .sort((a, b) => a.localeCompare(b))
                        .map((city) => (
                          <option value={city} key={city}>
                            {city}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="field field-full">
                    <label>Full delivery address</label>
                    <textarea
                      value={checkout.address}
                      onChange={(event) =>
                        setCheckout((previous) => ({ ...previous, address: event.target.value }))
                      }
                      placeholder="House number, street name, landmark..."
                      rows="3"
                      required
                      disabled={processing}
                    />
                  </div>
                </div>

                <label className="admin-checkbox-field">
                  <input
                    type="checkbox"
                    checked={saveAddress}
                    onChange={(event) => setSaveAddress(event.target.checked)}
                  />
                  Save this address for next time
                </label>

                {hasSavedAddress && (
                  <button
                    type="button"
                    className="btn-text"
                    style={{ marginTop: "10px" }}
                    onClick={() => setEditingAddress(false)}
                    disabled={processing}
                  >
                    Use saved address instead
                  </button>
                )}
              </>
            )}

            {checkout.deliveryMethod === "delivery" && (
              <div className="delivery-estimator">
                <span>Estimated arrival</span>
                <strong>{deliveryEstimate.label}</strong>
                <small>{checkout.state ? `Delivery fee: ${money(deliveryFee)}` : "Choose a state to calculate delivery fee"}</small>
              </div>
            )}

            <div className="checkout-section-title">
              <span>3</span>
              Order summary
            </div>

            <div className="checkout-summary">
              {cart.map((item) => (
                <div key={item.id}>
                  <span>
                    {item.product?.name} × {item.quantity}
                  </span>
                  <strong>{money(item.subtotal)}</strong>
                </div>
              ))}

              <div>
                <span>{checkout.deliveryMethod === "pickup" ? "Pickup" : `Delivery${checkout.state ? ` to ${checkout.state}` : ""}`}</span>
                <strong>{checkout.deliveryMethod === "pickup" ? "Free" : checkout.state ? money(deliveryFee) : "Select a state"}</strong>
              </div>

              <div className="checkout-total">
                <span>Total to pay</span>
                <strong>{money(orderTotal)}</strong>
              </div>
            </div>

            <button className="btn-primary full pay-button" type="submit" disabled={processing}>
              {processing ? "Opening secure payment..." : `Pay ${money(orderTotal)}`}
            </button>

            <div className="payment-security">
              <span>🔒</span>
              <div>
                <strong>Secure payment</strong>
                <small>Your payment is securely processed by Paystack.</small>
              </div>
            </div>
          </form>

        </div>

        ) : isCategoriesRoute ? (

        <div className="categories-page">
          <button className="product-page-back" onClick={() => navigate(-1)}>
            ← Back
          </button>

          <div className="modal-head">
            <span className="modal-kicker">Browse</span>
            <h2>All categories.</h2>
            <p>Pick a category to see everything we have in it.</p>
          </div>

          <div className="categories-page-grid">
            <button
              className={`category-icon-tile ${category === "All" ? "active" : ""}`}
              onClick={() => {
                setCategory("All");
                navigate("/");
                scrollToSection("shop");
              }}
            >
              <span className="category-icon-box">▦</span>
              <span>All</span>
            </button>

            {categories.map((item) => (
              <button
                className={`category-icon-tile ${category === item.name ? "active" : ""}`}
                key={item.name}
                onClick={() => {
                  setCategory(item.name);
                  navigate("/");
                  scrollToSection("shop");
                }}
              >
                <span className="category-icon-box">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} />
                  ) : (
                    item.icon || "◆"
                  )}
                </span>
                <span>{item.name}</span>
              </button>
            ))}
          </div>
        </div>

        ) : (
        <>

        {/* =================================================
            HERO
            ================================================= */}

                        <section className="hero" id="top">

          <div className="hero-glow hero-glow-one" />
          <div className="hero-glow hero-glow-two" />

          <div className="hero-copy">

            <span className="hero-eyebrow-plain">PREMIUM PHONE ACCESSORIES</span>

            <h1>
  Top Quality<br />
  <em>Phone<br />Accessories &amp; Gadgets</em>
</h1>

            <p>Keep your device safe, stylish and powered up.</p>

            <div className="hero-buttons">
              <button className="btn-primary hero-btn" onClick={() => scrollToSection("shop")}>
                Shop Now
                <span>→</span>
              </button>

              <button className="btn-secondary" onClick={() => scrollToSection("categories")}>
                Explore Categories
              </button>
            </div>

            <div className="hero-trust">
              <div><span className="hero-trust-icon"><Icon name="shield" size={16} /></span>Quality Products</div>
              <div><span className="hero-trust-icon"><Icon name="truck" size={16} /></span>Fast Delivery</div>
              <div><span className="hero-trust-icon"><Icon name="chat" size={16} /></span>WhatsApp Ordering</div>
            </div>

          </div>

        </section>

        {/* =================================================
            CATEGORIES
            ================================================= */}

        <section className="categories-section categories-overlap" id="categories">

          <div className="section-heading">
            <div>
              <span className="section-kicker">Shop by category</span>
              <h2>Shop by category</h2>
              <span className="section-kicker">Shop by category</span>
            </div>

            <button
              className="view-all-link"
              onClick={() => {
                setCategory("All");
                scrollToSection("shop");
              }}
            >
              View all categories →
            </button>
          </div>

          <div className="category-icon-row">
            <button
              className={`category-icon-tile ${category === "All" ? "active" : ""}`}
              onClick={() => {
                setCategory("All");
                scrollToSection("shop");
              }}
            >
              <span className="category-icon-box">▦</span>
              <span>All</span>
            </button>

            {categories.map((item) => (
              <button
                className={`category-icon-tile ${category === item.name ? "active" : ""}`}
                key={item.name}
                onClick={() => {
                  setCategory(item.name);
                  scrollToSection("shop");
                }}
              >
                <span className="category-icon-box">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} />
                  ) : (
                    item.icon || "◆"
                  )}
                </span>
                <span>{item.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* =================================================
            TRENDING NOW
            ================================================= */}

        {trendingProducts.length > 0 && (
          <section className="trending-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">Trending now</span>
                <h2>Best sellers</h2>
              </div>
            </div>

            <div className="trending-scroll">
              {trendingProducts.map((product) => {
                const image = getProductImage(product);
                const stock = Number(product.stock || 0);

                return (
                  <button
                    className="trending-card"
                    key={product.id}
                    onClick={() => navigate(`/product/${product.id}`)}
                  >
                    <div className="trending-card-image">
                      {image ? (
                        <img src={image} alt={product.name} loading="lazy" />
                      ) : (
                        <div className="product-placeholder">
                          <span>S</span>
                        </div>
                      )}
                    </div>
                    <span className="trending-card-name">{product.name}</span>
                    <strong className="trending-card-price">{money(product.price)}</strong>
                    {(() => {
  const s = getProductRatingSummary(product.id);
  return s.count > 0 ? (
    <span className="card-rating">
      <span className="stars">
        {"★".repeat(Math.round(s.average))}{"☆".repeat(5 - Math.round(s.average))}
      </span>{" "}
      ({s.count})
    </span>
  ) : null;
})()}
                    {stock <= 0 && <span className="sold-out">Sold out</span>}
                  </button>
                );
              })}
            </div>
          </section>
        )}


        {/* =================================================
            SHOP
            ================================================= */}

        <section className="shop-section" id="shop">

          <div className="shop-header">
            <div>
              <span className="section-kicker">The collection</span>
              <h2>Featured <em>products.</em></h2>
            </div>

            <div className="shop-tools">
              <div className="search-box">
                <span><Icon name="search" size={18} /></span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products..."
                />
                {search && (
                  <button onClick={() => setSearch("")} aria-label="Clear search">
                    ×
                  </button>
                )}
              </div>

              <select
                className="sort-select"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                aria-label="Sort products"
              >
                <option value="newest">Newest first</option>
                <option value="price-asc">Price: Low to high</option>
                <option value="price-desc">Price: High to low</option>
              </select>
            </div>
          </div>

          <div className="shop-trust-line">
            <span>◆ Premium quality</span>
            <span>🔒 Secure checkout</span>
            <span>🚚 Nationwide delivery</span>
            <span>◎ Order tracking</span>
          </div>

          <div className="filter-row">
            <button
              className={category === "All" ? "filter-chip active" : "filter-chip"}
              onClick={() => setCategory("All")}
            >
              All
            </button>
            {categories.map((item) => (
              <button
                key={item.name}
                className={category === item.name ? "filter-chip active" : "filter-chip"}
                onClick={() => setCategory(item.name)}
              >
                {item.name}
              </button>
            ))}
          </div>

          {gridLoading ? (
            <div className="product-grid">
              {Array.from({ length: 6 }).map((_, index) => (
                <SkeletonCard key={index} />
              ))}
            </div>
          ) : sortedProducts.length === 0 ? (
            <div className="empty-shop">
              <svg className="empty-bag" viewBox="0 0 48 48" fill="none">
                <circle cx="21" cy="21" r="13" stroke="var(--gold)" strokeWidth="2" />
                <path d="M30 30l9 9" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <h3>No products found.</h3>
              <p>Try another search or choose a different category.</p>
              <button
                className="btn-secondary"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                }}
              >
                View everything
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {sortedProducts.map((product, index) => {

                const stock = Number(product.stock || 0);
                const image = getProductImage(product);

                return (
                  <Reveal key={product.id} delay={(index % 8) * 60}>
                  <article className="product-card">
                    <div className="product-visual-wrap">
                      <button
                        className="product-visual"
                        onClick={() => navigate(`/product/${product.id}`)}
                      >
                        {image ? (
                          <img src={image} alt={product.name} loading="lazy" />
                        ) : (
                          <div className="product-placeholder">
                            <span>S</span>
                          </div>
                        )}

                        <span className="product-view">View</span>

                        {stock <= 0 && <span className="sold-out">Sold out</span>}
                        {stock > 0 && stock <= 5 && (
                          <span className="low-stock">Only {stock} left</span>
                        )}
                        {product.created_at &&
                          Date.now() - new Date(product.created_at).getTime() <
                            14 * 24 * 60 * 60 * 1000 && (
                            <span className="new-badge">New</span>
                          )}
                      </button>
                    </div>

                    <div className="product-content">
                      <span className="product-category">{product.category || "Shindara"}</span>
                      <h3>{product.name}</h3>

                      {(() => {
                        const summary = getProductRatingSummary(product.id);
                        return summary.count > 0 ? (
                          <span className="card-rating">
                            <span className="stars">★</span> {summary.average.toFixed(1)} ({summary.count})
                          </span>
                        ) : null;
                      })()}

                      <strong className="product-price">{money(product.price)}</strong>

                      <span className={`stock-indicator ${stock <= 0 ? "out" : ""}`}>
                        <span className="stock-dot" />
                        {stock <= 0 ? "Out of stock" : "In Stock"}
                      </span>

                      <div className="product-footer">
                        <button
                          className={`product-add ${justAddedId === product.id ? "just-added" : ""}`}
                          aria-label={stock <= 0 ? "Notify me when back in stock" : "Add to cart"}
                          onClick={async () => {
                            if (stock <= 0) {
                              await requestStockNotify(product);
                              return;
                            }
                            const ok = await addToCart(product);
                            if (ok) celebrateAdd(product.id);
                          }}
                        >
                          {justAddedId === product.id ? "✓" : stock <= 0 ? "🔔" : "🛒"}
                        </button>

                        <button
                          className={`wishlist-heart-inline ${wishlist.includes(product.id) ? "active" : ""}`}
                          onClick={() => toggleWishlist(product)}
                          aria-label={
                            wishlist.includes(product.id)
                              ? "Remove from wishlist"
                              : "Save to wishlist"
                          }
                        >
                          {wishlist.includes(product.id) ? "♥" : "♡"}
                        </button>
                      </div>
                    </div>
                  </article>
                  </Reveal>
                );
              })}
            </div>
          )}

        </section>

        {/* =================================================
            TRUST STRIP
            ================================================= */}

        <section className="trust-strip-full">
  <div className="trust-strip-item">
    <span><Icon name="truck" size={24} /></span>
    <div><strong>Fast Delivery</strong><small>Get your orders delivered to your doorstep.</small></div>
  </div>
  <div className="trust-strip-item">
    <span><Icon name="lock" size={24} /></span>
    <div><strong>Secure Checkout</strong><small>Your information and payment are always safe.</small></div>
  </div>
  <div className="trust-strip-item">
    <span><Icon name="cart" size={24} /></span>
    <div><strong>Easy Shopping</strong><small>Browse, add to cart, and checkout in just a few clicks.</small></div>
  </div>
  <div className="trust-strip-item">
    <span><Icon name="headset" size={24} /></span>
    <div><strong>Customer Support</strong><small>We're here to help whenever you need us.</small></div>
  </div>
</section>

        {/* =================================================
            CUSTOMER PHOTO WALL
            ================================================= */}

        {photoReviews.length > 0 && (
          <section className="customer-wall-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">Real customers</span>
                <h2>Shindara, <em>in the wild.</em></h2>
              </div>
            </div>

            <div className="customer-wall-scroll">
              {photoReviews.map((review) => (
                <button
                  key={review.id}
                  className="customer-wall-card"
                  onClick={() => navigate(`/product/${review.product_id}`)}
                >
                  <img src={review.photo_url} alt={`Photo from ${review.customer_name}`} />
                  <div className="customer-wall-caption">
                    <span className="stars">{"★".repeat(review.rating)}</span>
                    <strong>{review.customer_name}</strong>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* =================================================
            BRAND CTA
            ================================================= */}

        <section className="brand-cta">
          <div className="brand-cta-pattern">SHINDARA · PHONEFLAIR · SHINDARA · PHONEFLAIR</div>

          <div className="brand-cta-content">
            <span className="section-kicker">Shindara Phoneflair</span>
            <h2>
              Better accessories.
              <br />
              <em>Better everyday.</em>
            </h2>
            <p>Your phone is part of your everyday life. Give it accessories that belong there.</p>
            <button className="btn-light" onClick={() => scrollToSection("shop")}>
              Shop now
            </button>
          </div>
        </section>

        </>
        )}

      </main>

      {/* ===================================================
          FOOTER
          =================================================== */}

      <footer className="footer">
        <div className="footer-main">

          <div className="footer-brand">
            <div className="footer-logo">
              {siteSettings.logo_url ? (
                <img className="logo-image" src={siteSettings.logo_url} alt="Shindara PhoneFlair" />
              ) : (
                <span>◆</span>
              )}
              <div>
                <strong>Shindara</strong>
                <small>PHONEFLAIR</small>
              </div>
            </div>
            <p>Premium phone accessories for people who care about the details.</p>
            <button className="footer-shop" onClick={() => scrollToSection("shop")}>
              Shop collection
            </button>
          </div>

          <div className="footer-column">
            <h4>Shop</h4>
            <button
              onClick={() => {
                setCategory("All");
                scrollToSection("shop");
              }}
            >
              All products
            </button>
            <button
              onClick={() => {
                setCategory("Phone Cases");
                scrollToSection("shop");
              }}
            >
              Phone Cases
            </button>
            <button
              onClick={() => {
                setCategory("Chargers");
                scrollToSection("shop");
              }}
            >
              Chargers
            </button>
            <button
              onClick={() => {
                setCategory("Power Banks");
                scrollToSection("shop");
              }}
            >
              Power Banks
            </button>
            <button
              onClick={() => {
                if (!user) {
                  setAuthMode("login");
                  setModal("auth");
                } else {
                  setModal("orders");
                }
              }}
            >
              My orders
            </button>
            <button onClick={() => navigate("/cart")}>
              My cart
            </button>
          </div>

          <div className="footer-column">
            <h4>Connect</h4>
            <a
              className="footer-link"
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
            {siteSettings.instagram_url && (
              <a
                className="footer-link"
                href={siteSettings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>
            )}
            {siteSettings.tiktok_url && (
              <a
                className="footer-link"
                href={siteSettings.tiktok_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                TikTok
              </a>
            )}
            {siteSettings.support_email && (
              <a className="footer-link" href={`mailto:${siteSettings.support_email}`}>
                Contact us
              </a>
            )}
          </div>

        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Shindara PhoneFlair</span>
          <span>Built for better everyday tech.</span>
        </div>
      </footer>

      {/* ===================================================
          BOTTOM TAB BAR (mobile)
          =================================================== */}

      <nav className="bottom-tabs">
        <button className="bottom-tab active" onClick={() => scrollToSection("top")}>
          <span><Icon name="home" /></span>
          Home
        </button>

        <button className="bottom-tab" onClick={() => navigate("/categories")}>
          <span><Icon name="grid" /></span>
          Categories
        </button>

        <button className="bottom-tab" onClick={() => navigate("/cart")}>
          <span className="bottom-tab-cart-icon">
            <Icon name="cart" />
            {cartCount > 0 && <b className="bottom-tab-count">{cartCount}</b>}
          </span>
          Cart
        </button>

        <button
          className="bottom-tab"
          onClick={() => {
            if (user) {
              setModal("settings");
            } else {
              setAuthMode("login");
              resetAuthForm();
              setModal("auth");
            }
          }}
        >
          <span><Icon name="user" /></span>
          Account
        </button>
      </nav>

      {/* ===================================================
          PRODUCT MODAL
          =================================================== */}

      {/* product content has moved into <main> as a real page — see below */}

      {/* ===================================================
          AUTH MODAL
          =================================================== */}

      {modal === "auth" && (
        <Modal onClose={() => setModal(null)} processing={processing}>
          {authMode === "forgot" ? (
            <>
              <div className="modal-head">
                <span className="modal-kicker">Shindara PhoneFlair</span>
                <h2>Reset your password.</h2>
                <p>
                  {resetSent
                    ? "Check your email for a reset link."
                    : "Enter your email and we'll send you a reset link."}
                </p>
              </div>

              {authError && <div className="message error">{authError}</div>}

              {resetSent ? (
                <button
                  className="btn-secondary full"
                  onClick={() => {
                    setAuthMode("login");
                    setResetSent(false);
                    setAuthError("");
                  }}
                >
                  Back to sign in
                </button>
              ) : (
                <form onSubmit={sendPasswordReset}>
                  <div className="field">
                    <label>Email address</label>
                    <input
                      type="email"
                      value={authEmail}
                      onChange={(event) => setAuthEmail(event.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                    />
                  </div>

                  <button className="btn-primary full" type="submit" disabled={resetLoading}>
                    {resetLoading ? "Sending..." : "Send reset link"}
                  </button>

                  <button
                    type="button"
                    className="switch-auth"
                    onClick={() => {
                      setAuthMode("login");
                      setAuthError("");
                    }}
                  >
                    Back to sign in
                  </button>
                </form>
              )}
            </>
          ) : (
            <>
              <div className="modal-head">
                <span className="modal-kicker">Shindara PhoneFlair</span>
                <h2>{authMode === "login" ? "Welcome back." : "Create your account."}</h2>
                <p>
                  {authMode === "login"
                    ? "Sign in to manage your cart and orders."
                    : "Create an account to start shopping."}
                </p>
              </div>

              {authError && (
                <div className={`message ${/created|verification/i.test(authError) ? "success" : "error"}`}>
                  {authError}
                </div>
              )}

              <button className="google-button" disabled={authLoading} onClick={handleGoogleLogin}>
                <span>G</span>
                Continue with Google
              </button>

              <div className="or-divider">
                <span />
                <b>or</b>
                <span />
              </div>

              <form onSubmit={handleAuth}>
                {authMode === "signup" && (
                  <>
                    <div className="field">
                      <label>Full name</label>
                      <input
                        value={authName}
                        onChange={(event) => setAuthName(event.target.value)}
                        placeholder="Your full name"
                        autoComplete="name"
                      />
                    </div>

                    <div className="field">
                      <label>Phone number</label>
                      <input
                        value={authPhone}
                        onChange={(event) => setAuthPhone(event.target.value)}
                        placeholder="08012345678"
                        inputMode="tel"
                        autoComplete="tel"
                      />
                    </div>
                  </>
                )}

                <div className="field">
                  <label>Email address</label>
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(event) => setAuthEmail(event.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </div>

                <div className="field">
                  <label>Password</label>
                  <div className="password-field">
                    <input
                      type={showAuthPassword ? "text" : "password"}
                      value={authPassword}
                      onChange={(event) => setAuthPassword(event.target.value)}
                      placeholder="At least 6 characters"
                      autoComplete={authMode === "login" ? "current-password" : "new-password"}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowAuthPassword((value) => !value)}
                      aria-label={showAuthPassword ? "Hide password" : "Show password"}
                    >
                      {showAuthPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {authMode === "login" && (
                  <button
                    type="button"
                    className="forgot-password-link"
                    onClick={() => {
                      setAuthMode("forgot");
                      setAuthError("");
                      setResetSent(false);
                    }}
                  >
                    Forgot password?
                  </button>
                )}

                <button className="btn-primary full" type="submit" disabled={authLoading}>
                  {authLoading ? "Please wait..." : authMode === "login" ? "Sign in" : "Create account"}
                </button>
              </form>

              <button
                className="switch-auth"
                onClick={() => {
                  setAuthMode(authMode === "login" ? "signup" : "login");
                  setAuthError("");
                }}
              >
                {authMode === "login"
                  ? "Don't have an account? Create one"
                  : "Already have an account? Sign in"}
              </button>
            </>
          )}
        </Modal>
      )}

      {/* ===================================================
          SET NEW PASSWORD (after reset link)
          =================================================== */}

      {modal === "newPassword" && (
        <Modal onClose={() => setModal(null)} processing={processing}>
          <div className="modal-head">
            <span className="modal-kicker">Shindara PhoneFlair</span>
            <h2>Set a new password.</h2>
            <p>Choose a new password for your account.</p>
          </div>

          {newPasswordError && <div className="message error">{newPasswordError}</div>}

          <form onSubmit={updatePassword}>
            <div className="field">
              <label>New password</label>
              <div className="password-field">
                <input
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowNewPassword((value) => !value)}
                  aria-label={showNewPassword ? "Hide password" : "Show password"}
                >
                  {showNewPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button className="btn-primary full" type="submit" disabled={newPasswordLoading}>
              {newPasswordLoading ? "Updating..." : "Update password"}
            </button>
          </form>
        </Modal>
      )}

      {/* ===================================================
          WISHLIST MODAL
          =================================================== */}

      {modal === "wishlist" && (
        <Modal onClose={() => setModal(null)} wide processing={processing}>
          <div className="modal-head">
            <span className="modal-kicker">Saved for later</span>
            <h2>Your wishlist.</h2>
            <p>
              {wishlistProducts.length} item{wishlistProducts.length !== 1 ? "s" : ""} saved.
            </p>
          </div>

          {wishlistProducts.length === 0 ? (
            <div className="modal-empty">
              <svg className="empty-bag" viewBox="0 0 48 48" fill="none">
                <path
                  d="M24 40s-14-8.6-14-19a9 9 0 0114-7.5A9 9 0 0138 21c0 10.4-14 19-14 19z"
                  stroke="var(--flair)"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
              <h3>Nothing saved yet.</h3>
              <p>Tap the heart on any product to save it here.</p>
              <button
                className="btn-primary"
                onClick={() => {
                  setModal(null);
                  scrollToSection("shop");
                }}
              >
                Browse products
              </button>
            </div>
          ) : (
            <div className="wishlist-list">
              {wishlistProducts.map((product) => {
                const stock = Number(product.stock || 0);
                return (
                  <div className="wishlist-row" key={product.id}>
                    <div className="wishlist-row-image">
                      {getProductImage(product) ? (
                        <img src={getProductImage(product)} alt={product.name} />
                      ) : (
                        <span>S</span>
                      )}
                    </div>

                    <div className="wishlist-row-info">
                      <span>{product.category || "Shindara"}</span>
                      <h4>{product.name}</h4>
                      <strong>{money(product.price)}</strong>
                    </div>

                    <div className="wishlist-row-actions">
                      <button
                        className="btn-secondary"
                        disabled={stock <= 0}
                        onClick={async () => {
                          const ok = await addToCart(product);
                          if (ok) celebrateAdd(product.id);
                        }}
                      >
                        {stock <= 0 ? "Sold out" : "Add to Cart"}
                      </button>
                      <button className="remove" onClick={() => toggleWishlist(product)}>
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Modal>
      )}

      {/* ===================================================
          CART MODAL
          =================================================== */}

      {/* cart content has moved into <main> as a real page — see below */}

      {/* ===================================================
          CHECKOUT MODAL
          =================================================== */}

      {/* checkout content has moved into <main> as a real page — see below */}

      {/* ===================================================
          ORDERS MODAL
          =================================================== */}

      {modal === "whatsappOrder" && (
        <Modal onClose={() => setModal(null)} wide processing={processing}>
          <div className="modal-head">
            <span className="modal-kicker">Order confirmation</span>
            <h2>{whatsAppOrder ? `Order ${whatsAppOrder.order_number}` : "Review your order"}</h2>
            <p>{whatsAppOrder ? "Your order has been saved. Continue to WhatsApp to confirm availability and delivery." : "Confirm your details and we'll save this order before opening WhatsApp."}</p>
            {whatsAppOrder && <p>Customer: {whatsAppOrder.customer_name}</p>}
          </div>

          <div className="whatsapp-order-items">
            {(whatsAppOrder?.items || whatsAppDraft).map((item, index) => {
              const product = item.product || {};
              const image = item.product_image || getProductImage(product);
              const name = item.product_name || product.name || "Product";
              const unitPrice = Number(item.unit_price ?? item.price ?? product.price ?? 0);
              const quantity = Number(item.quantity || 1);
              return (
                <div className="whatsapp-order-item" key={item.id || item.product_id || index}>
                  {image ? <img src={image} alt={name} /> : <div className="whatsapp-order-image-empty">S</div>}
                  <div>
                    <strong>{name}</strong>
                    {item.variant && <small>{item.variant}</small>}
                    <span>Quantity: {quantity}</span>
                    <span>Unit price: {money(unitPrice)}</span>
                  </div>
                  <strong>{money(Number(item.total_price ?? unitPrice * quantity))}</strong>
                </div>
              );
            })}
            <div className="whatsapp-order-total">
              <span>Total</span>
              <strong>{money(whatsAppOrder?.total_price ?? whatsAppDraft.reduce((sum, item) => sum + Number(item.subtotal || 0), 0))}</strong>
            </div>
          </div>

          {!whatsAppOrder ? (
            <>
              <div className="checkout-grid whatsapp-customer-fields">
                <div className="field">
                  <label htmlFor="whatsapp-customer-name">Your name</label>
                  <input
                    id="whatsapp-customer-name"
                    autoComplete="name"
                    value={whatsAppCustomer.name}
                    onChange={(event) => setWhatsAppCustomer((current) => ({ ...current, name: event.target.value }))}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="whatsapp-customer-phone">Phone number</label>
                  <input
                    id="whatsapp-customer-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="08012345678"
                    value={whatsAppCustomer.phone}
                    onChange={(event) => setWhatsAppCustomer((current) => ({ ...current, phone: event.target.value }))}
                    required
                  />
                </div>
              </div>
              <button className="btn-primary full" onClick={saveWhatsAppOrder} disabled={processing}>
                {processing ? "Saving order..." : "Confirm Order"}
              </button>
              <button className="btn-secondary full" onClick={() => setModal(null)} disabled={processing}>
                Cancel
              </button>
            </>
          ) : (
            <div className="whatsapp-order-actions">
              <a
                className="btn-primary full"
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  `Hello Shindara PhoneFlair 👋\n\nI’d like to place an order.\n\nOrder No: ${whatsAppOrder.order_number}\n${whatsAppOrder.items.map((item, index) => `${whatsAppOrder.items.length > 1 ? `${index + 1}. ` : "Product: "}${item.product_name} ${whatsAppOrder.items.length > 1 ? `× ${item.quantity} — ${money(item.unit_price)}` : `Quantity: ${item.quantity} Price: ${money(item.unit_price)}`}`).join("\n")}\nTotal: ${money(whatsAppOrder.total_price)}\n\nPlease confirm availability and delivery details.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  clearCart();
                  setModal(null);
                }}
              >
                Continue to WhatsApp
              </a>
              <button className="btn-secondary full" onClick={() => setModal(null)}>
                Cancel
              </button>
            </div>
          )}
        </Modal>
      )}

      {modal === "orders" && (
        <Modal onClose={() => setModal(null)} wide processing={processing}>
          <div className="modal-head">
            <span className="modal-kicker">Your account</span>
            <h2>Your orders.</h2>
            <p>Track every Shindara purchase from payment to delivery.</p>
          </div>

          {orders.length === 0 ? (
            <div className="modal-empty">
              <svg className="empty-bag" viewBox="0 0 48 48" fill="none">
                <path d="M24 8l16 8v16l-16 8-16-8V16l16-8z" stroke="var(--teal)" strokeWidth="2" strokeLinejoin="round" />
                <path d="M8 16l16 8 16-8M24 24v16" stroke="var(--teal)" strokeWidth="2" strokeLinejoin="round" />
              </svg>
              <h3>No orders yet.</h3>
              <p>Your completed purchases will appear here.</p>
              <button
                className="btn-primary"
                onClick={() => {
                  setModal(null);
                  scrollToSection("shop");
                }}
              >
                Start shopping
              </button>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <button
                  className="order-card"
                  key={order.id}
                  onClick={() => {
                    setSelectedOrder(order);
                    setModal("tracking");
                  }}
                >
                  <div className="order-card-main">
                    <span>{formatDate(order.created_at)}</span>
                    <h3>
                      {order.order_number || order.tracking_number || `Order #${String(order.id).slice(0, 8)}`}
                    </h3>
                    <p>
                      {order.items?.length || 0} item{order.items?.length !== 1 ? "s" : ""}{" "}
                      · {money(order.total)}
                    </p>
                  </div>

                  <div className="order-card-status">
                    <span className="status-pending">
                      {String(order.order_status || order.status || "WhatsApp Order Received").toUpperCase()}
                    </span>
                    <strong>→</strong>
                  </div>
                </button>
              ))}
            </div>
          )}
        </Modal>
      )}

      {/* ===================================================
          PAYMENT SUCCESS
          =================================================== */}

      {modal === "success" && selectedOrder && (
        <Modal onClose={() => setModal("tracking")} processing={processing}>
          <div className="success-screen">
            <svg className="success-check" viewBox="0 0 60 60" fill="none">
              <circle className="success-check-ring" cx="30" cy="30" r="27" />
              <path className="success-check-mark" d="M18 31l8 8 16-18" />
            </svg>

            <h2>Payment confirmed.</h2>
            <p>
              {money(selectedOrder.total)} paid · Order{" "}
              {selectedOrder.tracking_number || `#${String(selectedOrder.id).slice(0, 8)}`}
            </p>

            <button className="btn-primary" onClick={() => setModal("tracking")}>
              View my order
            </button>
          </div>
        </Modal>
      )}

      {/* ===================================================
          TRACKING MODAL
          =================================================== */}

      {modal === "tracking" && selectedOrder && (
        <Modal onClose={() => setModal("orders")} wide processing={processing}>
          <div className="modal-head">
            <span className="modal-kicker">Order tracking</span>
            <h2>{selectedOrder.order_number || selectedOrder.tracking_number || "Order"}</h2>
            <p>Keep this tracking number for your delivery reference.</p>
          </div>

          <div className="tracking-overview">
            <div>
              <span>Payment</span>
              <strong>{String(selectedOrder.payment_status || "pending").toUpperCase()}</strong>
            </div>

            <div>
              <span>Order status</span>
              <strong>
                {String(selectedOrder.order_status || selectedOrder.status || "WhatsApp Order Received").toUpperCase()}
              </strong>
            </div>

            <div>
              <span>Order date</span>
              <strong>{formatDate(selectedOrder.created_at)}</strong>
            </div>

            <div>
              <span>Payment reference</span>
              <strong className="reference">{selectedOrder.payment_reference || "—"}</strong>
            </div>
          </div>

          <div className="tracking-timeline">
            {[
              ["Order placed", "We've received your order."],
              ["Payment confirmed", "Your payment has been confirmed."],
              ["Processing", "Your items are being prepared."],
              ["Shipped", "Your order is on the way."],
              ["Out for delivery", "Your delivery is almost there."],
              ["Delivered", "Your order has arrived."],
            ].map(([title, description], index) => {

              const step = getTrackingStep(selectedOrder);
              const completed = index <= step;

              return (
                <div className={`timeline-item ${completed ? "completed" : ""}`} key={title}>
                  <div className="timeline-marker">{completed ? "✓" : index + 1}</div>
                  <div className="timeline-copy">
                    <h4>{title}</h4>
                    <p>{description}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {selectedOrder.status_note && (
            <div className="tracking-note">
              <span>📦</span>
              <p>{selectedOrder.status_note}</p>
            </div>
          )}

          <div className="tracking-items">
            <div className="tracking-section-title">Items in this order</div>

            {(selectedOrder.items || []).map((item) => (
              <div
                className="tracking-item"
                key={item.id || `${item.product_id}-${item.quantity}`}
              >
                <div>
                  <strong>{item.products?.name || item.product?.name || "Product"}</strong>
                  <span>
                    Qty {item.quantity} × {money(item.price)}
                  </span>
                </div>
                <strong>{money(Number(item.price || 0) * Number(item.quantity || 0))}</strong>
              </div>
            ))}
          </div>

          {Number(selectedOrder.delivery_fee) > 0 && (
            <div className="tracking-item">
              <span>Delivery fee</span>
              <strong>{money(selectedOrder.delivery_fee)}</strong>
            </div>
          )}

          <div className="tracking-grand-total">
            <span>Total paid</span>
            <strong>{money(selectedOrder.total)}</strong>
          </div>

          <div className="delivery-card">
            <div className="tracking-section-title">Delivery address</div>
            <strong>{selectedOrder.customer_name || "—"}</strong>
            <span>{selectedOrder.customer_phone || "—"}</span>
            <span>{selectedOrder.delivery_address || "—"}</span>
            <span>
              {selectedOrder.delivery_city || "—"}, {selectedOrder.delivery_state || "—"}
            </span>
          </div>
        </Modal>
      )}

      {/* ===================================================
          SETTINGS MODAL
          =================================================== */}

      {modal === "settings" && user && (
        <Modal
          onClose={() => {
            setModal(null);
            setAccountView("menu");
          }}
          processing={processing}
        >
          <div className="modal-head">
            <span className="modal-kicker">Your account</span>
            <h2>{accountView === "profile" ? "Edit profile." : "My account."}</h2>
          </div>

          <div className="profile-avatar">
            {(profile?.full_name || user.email || "S").charAt(0).toUpperCase()}
          </div>

          {accountView === "menu" ? (
            <div className="account-menu-list">
              <button className="account-menu-row" onClick={() => setAccountView("profile")}>
                <span>👤 Edit profile</span>
                <span>→</span>
              </button>

              <button
                className="account-menu-row"
                onClick={() => {
                  setAccountView("menu");
                  setModal("orders");
                }}
              >
                <span>📦 My orders</span>
                <span>→</span>
              </button>

              <button
                className="account-menu-row"
                onClick={() => {
                  setModal("wishlist");
                }}
              >
                <span>♡ Wishlist</span>
                <span>→</span>
              </button>

              <div className="account-menu-row account-menu-row-static">
                <span>◐ Appearance</span>
                <div className="appearance-switch appearance-switch-compact">
                  <button
                    className={theme === "system" ? "active" : ""}
                    onClick={() => setTheme("system")}
                  >
                    System
                  </button>
                  <button
                    className={theme === "light" ? "active" : ""}
                    onClick={() => setTheme("light")}
                  >
                    ☀ Light
                  </button>
                  <button
                    className={theme === "dark" ? "active" : ""}
                    onClick={() => setTheme("dark")}
                  >
                    ◐ Dark
                  </button>
                </div>
              </div>

              <button
                className="account-menu-row"
                onClick={() => {
                  window.open(`https://wa.me/${WHATSAPP_NUMBER}`, "_blank", "noopener,noreferrer");
                }}
              >
                <span>🎧 Help &amp; Support</span>
                <span>→</span>
              </button>

              <button className="logout-button" onClick={logout}>
                Sign out
              </button>
            </div>
          ) : (
            <>
              <div className="field">
                <label>Email</label>
                <input value={user.email || ""} readOnly />
              </div>

              <div className="field">
                <label>Full name</label>
                <input
                  value={profile?.full_name || ""}
                  onChange={(event) =>
                    setProfile((previous) => ({ ...(previous || {}), full_name: event.target.value }))
                  }
                  placeholder="Your full name"
                />
              </div>

              <div className="field">
                <label>Phone number</label>
                <input
                  value={profile?.phone || ""}
                  onChange={(event) =>
                    setProfile((previous) => ({ ...(previous || {}), phone: event.target.value }))
                  }
                  placeholder="08012345678"
                  inputMode="tel"
                />
              </div>

              <button
                className="btn-primary full"
                onClick={async () => {
                  await saveProfile();
                  setAccountView("menu");
                }}
              >
                Save profile
              </button>

              <button className="btn-text" style={{ marginTop: "14px" }} onClick={() => setAccountView("menu")}>
                ← Back to account menu
              </button>
            </>
          )}
        </Modal>
      )}

      {/* ===================================================
          STICKY ADD TO CART (mobile, on a product page)
          =================================================== */}

      {routedProductId && selectedProduct && (
        <div className="sticky-buy-bar">
          <div className="sticky-buy-info">
            <span>{selectedProduct.name}</span>
            <strong>{money(selectedProduct.price)}</strong>
          </div>
          <div className="sticky-buy-actions">
            <button
              className="btn-secondary"
              onClick={async () => {
                if (Number(selectedProduct.stock || 0) <= 0) {
                  await requestStockNotify(selectedProduct);
                  return;
                }
                const ok = await addToCart(selectedProduct);
                if (ok) celebrateAdd(selectedProduct.id);
              }}
            >
              {Number(selectedProduct.stock || 0) > 0 ? "Add" : "🔔"}
            </button>

            {Number(selectedProduct.stock || 0) > 0 && (
              <button className="btn-primary" onClick={() => buyNow(selectedProduct)}>
                Order on WhatsApp
              </button>
            )}
          </div>
        </div>
      )}

      {/* ===================================================
          STICKY ORDER TOTAL (mobile, on the checkout page)
          =================================================== */}

      {isCheckoutRoute && (
        <div className="sticky-buy-bar">
          <div className="sticky-buy-info">
            <span>Cart total</span>
            <strong>{money(orderTotal)}</strong>
          </div>
          <button
            className="btn-primary"
            disabled={processing}
            onClick={() => navigate("/cart", { replace: true })}
          >
            Order on WhatsApp
          </button>
        </div>
      )}

      {/* ===================================================
          WHATSAPP FLOATING BUTTON
          =================================================== */}

      <button
  className="chat-fab"
  onClick={() => setChatOpen((open) => !open)}
  aria-label="Chat assistant"
>
  {chatOpen ? "×" : <Icon name="chat" size={26} />}
</button>

{chatOpen && (
  <div className="chat-panel" role="dialog" aria-label="Shindara assistant">
    <div className="chat-head">
      <div>
        <strong>Shindara Assistant</strong>
        <span>Quick answers, or chat with us</span>
      </div>
      <button onClick={() => setChatOpen(false)} aria-label="Close chat">×</button>
    </div>

    <div className="chat-body">
      <div className="chat-bubble bot">Hi, how can we help you today?</div>
      {chatAnswer && (
        <>
          <div className="chat-bubble user">{chatAnswer.q}</div>
          <div className="chat-bubble bot">{chatAnswer.a}</div>
        </>
      )}
    </div>

    <div className="chat-quick">
      {CHAT_FAQ.map((item) => (
        <button
          key={item.q}
          onClick={() => {
            if (item.action === "orders") {
              setChatOpen(false);
              if (user) {
                setModal("orders");
              } else {
                setAuthMode("login");
                resetAuthForm();
                setModal("auth");
              }
              return;
            }
            setChatAnswer(item);
          }}
        >
          {item.q}
        </button>
      ))}
    </div>

    <a
      className="chat-wa"
      href={chatWhatsAppHref}
      target="_blank"
      rel="noopener noreferrer"
    >
      Chat with us on WhatsApp
    </a>
  </div>
)}

      {/* ===================================================
          NOTICE
          =================================================== */}

      {notice && (
        <div className="toast">
          <span>✓</span>
          <p>{notice}</p>
        </div>
      )}

    </div>
  );
}
