/* =========================================================
   CONTROL DE PERSONAL · FASE BETA
   Lógica de interfaz, Hub transversal (Vista Admin + Vistas por Departamento),
   normalización dd/mm/yyyy, modo Claro/Oscuro y sincronización automática.
   ========================================================= */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    DATA: "cp_beta_records_v1",
    THEME: "cp_beta_theme_v1",
    SCRIPT_URL: "cp_beta_script_url_v1"
  };

  const AUTO_SYNC_INTERVAL_MS = 30000;
  const DEPARTMENTS = ["Operations", "HR", "Marketing", "IT", "Finance"];
  const LOCATIONS = ["Office", "Hybrid", "Remote"];

  const SHIFT_INFO = {
    "1": { label: "Turno 1", schedule: "07:00 - 15:30 hrs", desc: "Jornada matutina estándar" },
    "2": { label: "Turno 2", schedule: "15:00 - 23:30 hrs", desc: "Jornada vespertina operativa" },
    "3": { label: "Turno 3", schedule: "23:00 - 07:00 hrs", desc: "Jornada nocturna continua" }
  };

  const DEPT_DESCRIPTIONS = {
    Operations: "Logística, planta operativa y continuidad de procesos.",
    HR: "Gestión de talento, bienestar y administración de personal.",
    Marketing: "Estrategia comercial, campañas y posicionamiento.",
    IT: "Infraestructura, desarrollo y soporte tecnológico.",
    Finance: "Control financiero, auditoría y tesorería corporativa."
  };

  /* Datos semilla originales de Control de Personal (220 registros) */
  const SEED_CSV = `Employee_ID,first_name,middle_name,last_name,department,hours_worked,shift_number,hire_date,overtime_hours,work_location
EMP9662,Anastassia,H,Amiable,Operations,39,1,7/24/2006,5,Remote
EMP9300,Tonia,X,Reckus,HR,37,2,11/15/2005,7,Remote
EMP6520,Nannette,M,Malcolm,Marketing,40,3,6/5/2022,0,Hybrid
EMP3050,Hamlen,S,Teodoro,Operations,39,1,12/8/2014,12,Office
EMP4250,Glynn,K,Devey,IT,37,1,10/12/2013,17,Office
EMP2918,Ward,Y,Stronough,Marketing,29,1,8/10/2008,11,Remote
EMP7743,Ludovico,L,Dogerty,IT,36,3,3/25/2006,12,Office
EMP9146,D'arcy,Z,Yaus,Operations,30,2,11/29/2002,5,Remote
EMP1665,Guy,Q,Towers,HR,37,2,2/1/2007,8,Hybrid
EMP3224,Merrile,M,Gillbey,Finance,35,1,1/9/2014,8,Hybrid
EMP3746,Elaine,N,Broxap,IT,32,1,11/15/2012,18,Remote
EMP9891,Brett,V,Lordon,Finance,38,2,9/13/2020,16,Remote
EMP3638,Dermot,K,Grestye,IT,33,3,10/19/2005,19,Hybrid
EMP7964,Clara,Q,Pragnall,Marketing,32,2,3/10/2013,2,Office
EMP3808,Aili,J,Hollow,Finance,40,1,10/31/2017,8,Office
EMP9271,Mark,R,Valdes,HR,31,2,5/30/2021,4,Remote
EMP7804,Danyelle,Q,Medcraft,Operations,35,3,10/21/2013,15,Office
EMP8278,Jehu,L,Bedell,HR,35,3,2/20/2003,12,Hybrid
EMP5583,Roanna,L,Gueinn,HR,39,1,11/13/2013,12,Hybrid
EMP3540,Phillipp,C,Bickmore,Operations,34,2,8/14/2008,3,Hybrid
EMP8315,Alistair,Q,Brittles,Operations,35,3,1/20/2012,17,Hybrid
EMP1158,Dewain,V,Dziwisz,Operations,35,3,3/5/2009,1,Hybrid
EMP8439,Magdalen,B,Storre,Finance,36,1,11/28/2008,9,Office
EMP7336,Chandler,F,Duinbleton,IT,36,2,5/14/2015,10,Hybrid
EMP8973,Mead,W,McAnalley,Marketing,40,3,5/9/2003,1,Hybrid
EMP7116,Jean,R,Jozefiak,IT,38,2,9/11/2005,19,Remote
EMP0861,Dwight,F,Bruntjen,IT,31,2,12/28/2001,0,Remote
EMP8923,Justus,P,Puckham,Marketing,29,2,5/3/2010,6,Hybrid
EMP5813,Guillermo,U,Boucher,IT,40,3,2/22/2021,18,Office
EMP5233,Puff,X,Marjoribanks,Operations,40,1,9/26/2000,3,Remote
EMP8576,Blakeley,A,Willmott,Marketing,36,3,3/21/2009,9,Remote
EMP5496,Harwell,G,D'Elia,Operations,28,2,8/17/2022,19,Hybrid
EMP5971,Bertie,H,Cordon,Finance,31,1,9/7/2018,0,Office
EMP4151,Ethyl,I,Tippin,IT,37,1,11/22/2008,11,Hybrid
EMP2781,Felic,U,Giacomozzo,Marketing,32,1,12/28/2015,18,Hybrid
EMP9141,Job,J,Hebbron,IT,28,2,9/24/2001,16,Remote
EMP0038,Fitz,T,Dumingos,IT,40,3,9/23/2004,17,Remote
EMP1050,Philip,R,Corradi,Operations,35,3,7/15/2005,10,Remote
EMP6066,Cindi,S,Ivashechkin,IT,32,2,8/17/2004,12,Remote
EMP5487,Bren,I,Snookes,IT,37,1,10/10/2011,15,Remote
EMP7347,Kristal,Q,Hockell,HR,34,1,5/8/2016,7,Hybrid
EMP4533,Brand,T,Tett,IT,34,3,2/9/2020,18,Hybrid
EMP6209,Eberto,F,Cuncliffe,Operations,33,3,7/25/2003,12,Remote
EMP6742,Andras,E,Deason,Marketing,39,3,1/27/2008,10,Hybrid
EMP0729,Norean,B,Shmyr,HR,31,2,2/9/2008,1,Hybrid
EMP2752,Colin,W,Gauche,Finance,34,1,10/27/2006,4,Office
EMP6072,Nikos,O,Hilldrup,Operations,32,2,6/9/2002,10,Hybrid
EMP3704,Roselin,Y,Pellingar,Finance,39,2,10/20/2011,17,Hybrid
EMP5649,Nicolea,W,Woofenden,Marketing,29,1,6/14/2018,8,Office
EMP7268,Hyacinthe,T,Whitefoot,IT,32,3,6/30/2007,16,Hybrid
EMP9153,Fredra,I,Wilflinger,Finance,40,1,6/4/2021,7,Office
EMP6959,Grange,D,Clamp,Finance,38,3,11/7/2002,17,Remote
EMP1803,Guendolen,X,Compson,Finance,33,1,9/26/2015,5,Office
EMP5153,Ash,N,Studd,Finance,29,1,3/28/2000,6,Office
EMP4739,Hilary,O,Ingliby,Marketing,28,3,8/2/2021,16,Office
EMP1191,Lacie,X,MacPharlain,Operations,39,2,1/22/2006,6,Office
EMP9121,Bevvy,S,Omand,Operations,34,3,11/6/2005,18,Office
EMP4417,Ashbey,T,Axcel,HR,39,2,9/3/2007,2,Hybrid
EMP4891,Otes,W,Toyne,IT,38,3,9/9/2019,1,Office
EMP8688,Abby,B,McWilliam,IT,30,1,12/18/2019,12,Hybrid
EMP8912,Glyn,Z,Checo,Finance,40,3,10/21/2016,0,Hybrid
EMP6318,Sisile,G,Jelk,Finance,35,3,2/23/2014,1,Remote
EMP2934,Sigismundo,C,Walkling,HR,40,2,9/15/2000,17,Hybrid
EMP0284,Tomaso,O,Micklewright,HR,38,1,2/12/2001,12,Office
EMP5603,Skipp,Q,Moreman,HR,39,1,5/31/2011,7,Office
EMP7492,Francklyn,Y,McGray,Marketing,30,1,6/10/2022,14,Remote
EMP9012,Wilhelmina,O,MacCafferky,IT,40,2,1/22/2011,6,Office
EMP9569,Celisse,L,Bladder,HR,34,2,12/4/2018,17,Office
EMP5781,Rolland,E,Kelling,Marketing,34,2,5/19/2012,8,Hybrid
EMP7584,Aida,N,Jewers,Operations,40,2,3/27/2012,9,Hybrid
EMP8068,Kylie,U,Andrea,Marketing,34,1,11/20/2008,7,Hybrid
EMP1662,Isis,V,Averay,Finance,40,3,8/21/2018,16,Hybrid
EMP6093,Shana,W,Le Fevre,Operations,35,2,12/20/2017,2,Remote
EMP7206,Ciro,O,Downham,Operations,38,2,11/15/2005,3,Hybrid
EMP4858,Gaston,N,Felmingham,Marketing,40,1,3/7/2021,11,Hybrid
EMP3547,Lorianne,F,Christiensen,Marketing,35,1,12/23/2021,6,Office
EMP6388,Meredith,S,Zapatero,HR,34,3,8/31/2001,6,Remote
EMP8012,Jody,X,Kemmet,Operations,35,3,6/27/2010,16,Remote
EMP0578,Aksel,K,Plak,Marketing,29,3,9/17/2002,18,Hybrid
EMP1881,Viole,K,Laye,IT,31,3,8/25/2020,8,Hybrid
EMP7501,Jeramie,Q,Cleland,Finance,32,1,6/24/2019,7,Office
EMP2495,Corliss,W,Danilchev,IT,39,3,12/16/2009,12,Hybrid
EMP7705,Lettie,G,Jodlowski,Marketing,35,2,4/26/2020,5,Office
EMP1840,Charissa,O,Knapman,Operations,38,3,6/7/2009,6,Hybrid
EMP9127,Chelsea,K,Hillam,Operations,29,1,1/21/2019,10,Remote
EMP5330,Dorise,A,Aviss,Marketing,33,2,5/8/2000,0,Office
EMP8966,Bertina,R,Kubacki,Marketing,31,3,2/5/2016,18,Hybrid
EMP2643,Ailee,C,Arthey,Operations,40,2,8/5/2018,14,Office
EMP7840,Gregorius,T,Deetch,IT,35,2,9/16/2006,18,Remote
EMP8224,Ty,K,Narey,IT,34,1,11/12/2014,11,Hybrid
EMP5904,Hattie,R,Overy,Finance,35,1,3/16/2019,4,Hybrid
EMP0602,Nicky,J,Rawcliff,Operations,38,3,11/17/2013,11,Remote
EMP1946,Lazarus,O,Pohlke,Operations,35,2,1/24/2015,3,Hybrid
EMP6525,Dix,B,Bartrop,Operations,33,2,5/10/2008,3,Hybrid
EMP1023,Rowland,N,Goodbar,Operations,32,1,2/11/2022,14,Hybrid
EMP2011,Emili,N,Bassick,HR,37,1,9/3/2008,8,Hybrid
EMP8626,August,Z,Gentil,Marketing,36,2,6/2/2005,18,Remote
EMP3589,Harrie,R,Clingan,Operations,34,2,2/19/2016,18,Hybrid
EMP2394,Joannes,Z,Turbern,Marketing,32,1,5/18/2021,19,Remote
EMP6574,Hercules,R,Danilishin,Marketing,38,1,9/26/2018,6,Office
EMP2260,Noam,R,Dacombe,HR,36,1,11/30/2012,6,Remote
EMP0708,Irvine,Q,Sperrett,Finance,35,2,11/24/2021,17,Remote
EMP7880,Vonny,I,Ebbrell,HR,37,1,10/21/2010,0,Remote
EMP9713,Alissa,U,Erik,Finance,31,3,3/5/2019,8,Office
EMP4718,Trevar,Z,Hebard,Marketing,32,2,6/24/2007,11,Office
EMP8195,Benita,R,Fulun,IT,34,1,6/18/2003,6,Hybrid
EMP8393,Melodie,K,Frary,Marketing,33,1,10/9/2012,0,Remote
EMP8140,Karol,T,Legges,IT,31,3,6/19/2010,5,Office
EMP0068,Catrina,S,Ranking,Finance,35,3,1/22/2002,15,Hybrid
EMP6170,Ambur,K,Morphet,Marketing,36,3,7/4/2006,20,Hybrid
EMP5333,Eloise,L,Heis,HR,30,1,1/28/2007,6,Office
EMP6692,Elinor,O,Glaves,HR,36,1,11/13/2013,11,Office
EMP0019,Valery,D,McKnish,IT,40,1,1/7/2015,10,Remote
EMP9717,Christy,O,Bostick,Operations,30,3,7/10/2006,8,Hybrid
EMP4927,Ferdinand,F,Greensitt,HR,31,1,11/6/2003,20,Office
EMP6629,Kris,P,Hebbard,HR,33,1,11/24/2015,11,Office
EMP2527,Rod,N,Nitti,Operations,36,2,12/28/2018,11,Remote
EMP4578,Munmro,P,Drinnan,HR,30,3,7/16/2019,4,Remote
EMP8233,Magdalena,A,Reignard,IT,37,2,7/23/2004,1,Office
EMP4434,Camel,N,Lowery,Marketing,29,3,10/13/2014,4,Remote
EMP4190,Scot,R,Crossley,IT,38,3,4/29/2017,18,Office
EMP8430,Dale,Z,Shottin,Marketing,33,2,8/9/2006,13,Remote
EMP8496,Oby,V,Gremane,Operations,40,1,3/24/2012,9,Hybrid
EMP0812,Lucius,Q,Hitter,Finance,38,1,6/23/2018,8,Hybrid
EMP4292,Sunny,F,Worlock,Finance,39,2,5/22/2016,12,Office
EMP7633,Cord,N,Desmond,Operations,30,3,8/31/2002,1,Hybrid
EMP9789,Larry,W,Rulten,Marketing,36,2,1/17/2012,17,Hybrid
EMP9719,Rip,I,Andrivot,HR,30,2,9/6/2000,4,Office
EMP9792,Faunie,L,Rawlingson,Finance,40,2,4/19/2011,14,Remote
EMP7431,Wynnie,E,Tippler,IT,29,1,1/15/2008,15,Office
EMP8847,Hatti,Z,Scroggie,Operations,39,3,9/6/2018,0,Remote
EMP9231,Bordie,R,Connikie,Finance,38,2,10/2/2011,14,Office
EMP1418,Ellwood,R,Beecraft,Operations,35,2,4/22/2022,16,Office
EMP9538,Normand,X,Copner,Marketing,37,2,8/11/2008,18,Hybrid
EMP9805,Brunhilde,Q,Picot,IT,30,3,6/4/2002,5,Hybrid
EMP7123,Jordain,F,Tappor,Marketing,33,1,1/8/2016,11,Office
EMP7347,Oswald,V,Lambis,Finance,34,2,10/9/2000,9,Office
EMP7712,Tabor,H,Frontczak,Operations,36,1,3/9/2005,6,Office
EMP8049,Analise,P,Kirstein,Operations,31,2,5/13/2011,14,Hybrid
EMP2961,Jorge,J,Gedge,Marketing,29,2,9/2/2018,13,Hybrid
EMP7617,Dallas,P,Chart,Finance,34,3,5/29/2011,9,Office
EMP6580,Otto,Y,Ringer,Marketing,37,3,1/1/2003,14,Office
EMP7890,Corbet,B,Fliege,Finance,40,2,12/14/2019,20,Office
EMP8482,Arabel,A,MacCarroll,HR,32,2,7/1/2000,3,Remote
EMP1228,Emelina,B,Vakhonin,Marketing,32,2,12/16/2022,9,Hybrid
EMP6817,Maressa,V,Diemer,IT,34,1,5/14/2002,14,Office
EMP6600,Janeva,I,Roles,IT,28,1,4/9/2011,15,Remote
EMP3874,Thekla,A,Accum,HR,28,2,11/4/2017,3,Remote
EMP9837,Kit,O,Bridle,Finance,39,3,8/27/2013,5,Hybrid
EMP5916,Reuven,A,de Clerc,Finance,29,3,9/29/2003,17,Office
EMP2269,Enid,F,Kingsman,Finance,34,2,12/7/2021,11,Hybrid
EMP6518,Peadar,B,Giblin,Marketing,37,1,5/27/2015,15,Office
EMP7502,Erek,J,Marquand,Marketing,38,1,4/8/2006,7,Office
EMP0782,Yasmeen,B,Whiteman,Marketing,33,1,6/18/2017,9,Hybrid
EMP1841,Leanora,H,Ricards,Finance,32,3,5/15/2013,14,Hybrid
EMP9340,Jasper,B,Decort,Marketing,34,2,6/15/2002,12,Office
EMP7497,Patten,D,Alves,Operations,36,2,2/9/2005,11,Hybrid
EMP0380,Rubina,D,Creeber,HR,29,2,2/9/2006,7,Remote
EMP8508,Angelico,P,Lorman,HR,34,2,10/29/2021,13,Office
EMP1406,Celesta,I,McKevany,Finance,38,3,5/19/2018,18,Office
EMP6250,Ernie,S,Beggini,Marketing,32,2,10/3/2011,15,Remote
EMP9379,Sigismondo,S,Bunson,HR,35,3,7/9/2016,18,Office
EMP7150,Arly,P,Milliere,Operations,28,2,5/2/2020,17,Office
EMP7559,Mirilla,L,Krolak,Marketing,36,3,8/10/2009,7,Office
EMP6421,Romonda,Q,Chung,Finance,33,1,6/4/2000,9,Office
EMP4632,Goraud,W,Cabrera,HR,40,2,3/16/2022,3,Office
EMP2165,Shalom,P,Mix,IT,33,2,11/18/2002,18,Hybrid
EMP2545,Margie,M,Pecht,IT,31,2,8/12/2010,2,Remote
EMP6231,Yuri,N,Goly,HR,35,1,11/17/2008,2,Hybrid
EMP4806,Kenton,U,Sculley,IT,39,3,6/29/2016,5,Office
EMP0056,Trey,G,Chang,IT,37,2,6/20/2013,17,Office
EMP2005,Adora,U,Stockow,Marketing,30,1,2/26/2006,16,Remote
EMP3885,Elspeth,O,Walrond,Marketing,40,2,5/17/2016,16,Hybrid
EMP5912,Devonne,K,Raffels,HR,28,2,12/31/2014,10,Office
EMP9899,Rhetta,L,Kleinbaum,IT,32,1,4/30/2019,16,Remote
EMP6739,Alla,T,Simmance,HR,40,2,5/18/2012,6,Hybrid
EMP6065,Engelbert,J,Rilton,Operations,35,1,4/16/2008,1,Remote
EMP3313,Lari,T,Giovannini,Marketing,28,1,4/27/2016,17,Office
EMP8015,Jaimie,W,Sprosson,HR,31,1,5/30/2011,10,Hybrid
EMP0961,Veriee,F,Laycock,Marketing,36,2,5/26/2018,4,Hybrid
EMP8152,Norma,M,Cruikshank,Finance,32,2,10/26/2006,12,Office
EMP1101,Etheline,Z,Gillford,Operations,35,2,12/7/2011,1,Hybrid
EMP4781,Gweneth,U,Palk,Finance,40,1,7/11/2005,17,Remote
EMP2710,Rafi,P,Blasik,IT,35,3,1/17/2005,7,Office
EMP7056,Wren,T,Peedell,IT,28,3,10/16/2010,5,Hybrid
EMP1330,Roslyn,B,Bakewell,Operations,32,2,8/26/2017,5,Remote
EMP2455,Gigi,K,Batters,Finance,36,3,7/14/2010,2,Hybrid
EMP3890,Gustavo,M,Fearnall,Marketing,35,2,12/20/2013,16,Office
EMP0833,Heloise,G,Wayvill,Marketing,30,2,9/3/2017,4,Office
EMP0425,Frank,B,Cockran,IT,30,3,2/16/2006,0,Hybrid
EMP3529,Muhammad,S,Meryett,Marketing,28,2,9/15/2013,16,Hybrid
EMP2616,Gardiner,X,Leyburn,Finance,32,3,2/18/2021,1,Office
EMP7888,Boris,L,Drable,Operations,38,2,5/2/2003,20,Office
EMP1034,Keeley,L,Bevington,Finance,32,1,11/22/2011,20,Hybrid
EMP6312,Stacy,M,Weddell,IT,39,3,1/10/2018,16,Remote
EMP5452,Rudolf,S,Tzuker,IT,31,3,9/23/2004,6,Hybrid
EMP8225,Locke,W,O'Dare,Finance,32,3,5/20/2019,4,Office
EMP8270,Bruis,Z,Andrewartha,Finance,28,3,12/31/2004,3,Remote
EMP8486,Kalila,Y,Horsefield,Operations,28,3,7/9/2022,3,Remote
EMP8110,Munmro,X,Reame,IT,34,3,5/11/2017,10,Remote
EMP9974,Harriet,R,Elcott,Operations,35,3,2/12/2018,20,Remote
EMP5889,Clarissa,C,Castelijn,Finance,35,2,6/20/2012,9,Office
EMP2090,Selig,V,Boarder,IT,32,1,5/30/2018,13,Office
EMP6586,Christin,M,Devenish,HR,33,2,4/27/2002,16,Office
EMP9584,Annissa,Z,Claypoole,IT,33,2,9/10/2021,12,Hybrid
EMP0285,Fidelia,E,Kennerknecht,Operations,38,1,6/30/2021,14,Hybrid
EMP5105,Leoline,H,Cosens,IT,38,2,3/11/2006,19,Hybrid
EMP5329,Anson,A,Cisneros,Finance,36,2,5/19/2004,14,Office
EMP4799,Donal,L,Lafayette,Finance,36,3,7/19/2017,16,Office
EMP1728,Lilian,F,Gadaud,Finance,31,2,9/3/2000,5,Remote
EMP0703,Abigail,G,Cromer,IT,30,2,12/31/2020,19,Remote
EMP4031,Towney,G,Jelley,HR,33,1,1/15/2001,13,Hybrid
EMP4695,Roderich,E,Liggens,IT,34,3,10/20/2003,5,Remote
EMP2432,Abner,X,Ripon,Finance,34,2,9/13/2017,20,Remote
EMP0754,Jennie,X,McWhin,HR,31,1,9/24/2020,13,Office
EMP0592,Carolus,H,Blackall,HR,29,1,11/11/2007,18,Remote
EMP3541,Bevvy,S,Godbold,Finance,34,3,9/13/2009,2,Hybrid
EMP1254,Fowler,W,Brotherwood,IT,28,3,10/22/2022,2,Remote
EMP4994,Ambrosio,M,Jewel,Operations,38,2,5/3/2021,11,Hybrid
EMP5670,Kareem,U,Grestye,Operations,40,1,4/8/2002,15,Remote
EMP4741,Gray,T,Lightwood,Operations,36,3,10/31/2019,6,Hybrid
EMP1351,Carlin,V,Bertlin,Finance,28,1,1/29/2011,5,Remote
EMP9886,Tonie,W,Worden,Operations,30,3,11/14/2021,11,Office
EMP9215,Vail,T,Drummond,Marketing,40,2,7/27/2003,14,Office
EMP7197,Odessa,B,Cleynaert,Finance,31,2,12/1/2019,18,Hybrid
EMP1407,Nikolos,C,Gabbot,HR,28,2,11/26/2001,19,Office
EMP0801,Gerrard,M,Tomkowicz,IT,37,3,1/23/2001,5,Hybrid
EMP7748,Brietta,T,Solesbury,HR,35,2,6/25/2009,5,Hybrid
EMP7504,Stanislaus,N,Giberd,Finance,32,3,8/13/2022,7,Remote
EMP4482,Tedmund,S,Pitchers,Finance,33,3,9/29/2022,5,Hybrid
EMP2813,Whitaker,N,Maddin,HR,36,2,7/2/2007,13,Office
EMP4758,Libbey,D,Warricker,Finance,31,2,4/21/2012,6,Remote
EMP1637,Pierre,C,Campa,Marketing,36,3,7/3/2004,18,Remote
EMP5717,Eda,Z,MacTrustrie,Operations,38,3,3/5/2020,3,Hybrid
EMP8785,Carling,D,Risdale,Finance,29,3,11/13/2019,11,Hybrid
EMP2396,Charlton,K,Pywell,HR,33,1,6/3/2009,14,Office
EMP9011,Ericka,G,Lacoste,HR,37,3,12/18/2020,6,Hybrid
EMP2706,Stanton,G,Jennins,HR,34,3,8/12/2022,9,Office
EMP3999,Gunner,R,Monkeman,Marketing,40,1,2/4/2008,2,Remote
EMP6598,Lem,W,Ferencowicz,Marketing,30,2,4/29/2010,18,Hybrid
EMP4717,Andrew,R,Nelsey,IT,28,3,8/10/2007,1,Office
EMP6529,Hercule,O,Ewestace,HR,40,2,3/12/2010,15,Hybrid
EMP2586,Alida,P,Cuschieri,Marketing,36,2,9/29/2010,19,Hybrid
EMP5045,Christye,H,Alexander,Marketing,34,2,10/5/2017,11,Office
EMP2740,Karrie,O,Mabb,Operations,38,3,8/12/2011,5,Hybrid
EMP3398,Olive,A,Stango,HR,40,2,2/11/2014,4,Remote
EMP7923,Albertina,G,Curbishley,HR,36,3,7/28/2007,3,Office
EMP5349,Doreen,E,O'Kenny,IT,32,3,11/10/2017,19,Office
EMP0977,Jojo,O,Mayberry,IT,39,1,12/26/2005,16,Remote
EMP8614,Winn,O,Meynell,HR,38,3,5/5/2013,3,Office`;

  /* Estado global */
  const state = {
    records: [],
    scriptUrl: "",
    activeView: "hub",
    scopeMode: "admin", // "admin" | "department"
    viewMode: "table",
    isSyncing: false,
    syncTimerId: null,
    filters: {
      search: "",
      department: "ALL",
      location: "ALL",
      shift: "ALL",
      distinction: "ALL",
      sortBy: "id-asc"
    },
    page: 1,
    pageSize: 15,
    pendingDeleteKey: null,
    activeDetailKey: null
  };

  const dom = {};

  function collectDom() {
    const ids = [
      "sidebar", "sidebarBackdrop", "sidebarDeptSection", "sidebarScopeTitle", "sidebarScopeDesc",
      "btnMobileMenu", "brandHomeLink", "globalSearchInput", "btnOpenHub",
      "btnConfigApi", "btnThemeToggle", "themeToggleLabel",
      "viewHub", "viewDirectory", "viewShifts", "viewReports",
      "hubAdminSection", "hubDepartmentsGrid",
      "dirScopeTag", "activeDeptBanner", "dirHeading", "dirSubtitle", "btnBackToHub", "btnNewEmployee",
      "kpiGrid", "kpiTotal", "kpiAvgHours", "kpiTotalMeta", "kpiOvertimeSum",
      "kpiOffice", "kpiOfficePct", "kpiOfficeBar",
      "kpiHybrid", "kpiHybridPct", "kpiHybridBar",
      "kpiRemote", "kpiRemotePct", "kpiRemoteBar",
      "dirSearchInput", "filterLocation", "filterShift", "filterDistinction",
      "sortBy", "btnClearFilters", "btnViewTable", "btnViewCards",
      "deptPillsBar", "tableViewContainer", "tableBody", "emptyState",
      "btnEmptyReset", "paginationBar", "paginationInfo", "pageSizeSelect",
      "btnPrevPage", "pageIndicator", "btnNextPage", "cardsViewContainer",
      "shiftsScopeMeta", "shiftsGrid", "reportsScopeMeta", "reportsContainer",
      "modalEmployeeForm", "employeeForm", "formModalTitle", "formModalSubtitle",
      "fieldOriginalId", "fieldEmployeeId", "fieldDepartment", "fieldFirstName",
      "fieldMiddleName", "fieldLastName", "fieldLocation", "fieldShift",
      "fieldHireDate", "fieldHours", "fieldOvertime", "formErrorMsg",
      "modalEmployeeDetail", "detailModalTitle", "detailModalSubtitle",
      "detailModalBody", "btnDetailEdit",
      "modalSheetsConfig", "sheetsConfigForm", "inputScriptUrl", "btnResetDemoData",
      "modalConfirmDelete", "deleteConfirmText", "btnConfirmDeleteAction",
      "toastContainer"
    ];
    ids.forEach((id) => {
      dom[id] = document.getElementById(id);
    });
  }

  /* Utilidades de seguridad y formato */
  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function pad2(num) {
    return String(num).padStart(2, "0");
  }

  function normalizeToSpanishDate(raw) {
    if (!raw) return "";
    const str = String(raw).trim();

    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(str)) {
      const parts = str.split("/").map(Number);
      if (parts[1] > 12) return `${pad2(parts[1])}/${pad2(parts[0])}/${parts[2]}`;
      if (parts[0] > 12) return `${pad2(parts[0])}/${pad2(parts[1])}/${parts[2]}`;
      const rawSegments = str.split("/");
      if (rawSegments[0].length === 2 && rawSegments[1].length === 2) {
        return `${pad2(parts[0])}/${pad2(parts[1])}/${parts[2]}`;
      }
      return `${pad2(parts[1])}/${pad2(parts[0])}/${parts[2]}`;
    }

    const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
    }

    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
      return `${pad2(parsed.getDate())}/${pad2(parsed.getMonth() + 1)}/${parsed.getFullYear()}`;
    }
    return str;
  }

  function csvUsDateToSpanish(usDate) {
    const parts = String(usDate || "").trim().split("/");
    if (parts.length !== 3) return normalizeToSpanishDate(usDate);
    const month = Number(parts[0]);
    const day = Number(parts[1]);
    const year = Number(parts[2]);
    if (!day || !month || !year) return "";
    return `${pad2(day)}/${pad2(month)}/${year}`;
  }

  function parseSpanishDate(ddmmyyyy) {
    const match = String(ddmmyyyy || "").trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!match) return null;
    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);
    const d = new Date(year, month - 1, day);
    if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
      return null;
    }
    return d;
  }

  function calculateTenure(ddmmyyyy) {
    const start = parseSpanishDate(ddmmyyyy);
    if (!start) return "Sin registro";
    const now = new Date();
    let years = now.getFullYear() - start.getFullYear();
    let months = now.getMonth() - start.getMonth();
    if (now.getDate() < start.getDate()) {
      months -= 1;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    if (years < 0) return "Reciente";
    return `${years}a ${months}m antigüedad`;
  }

  function getFullName(rec) {
    return [rec.first_name, rec.middle_name, rec.last_name].filter(Boolean).join(" ").trim();
  }

  function getInitials(rec) {
    const f = (rec.first_name || "").charAt(0).toUpperCase();
    const l = (rec.last_name || "").charAt(0).toUpperCase();
    return `${f}${l}` || "CP";
  }

  function normalizeRecord(raw, index = 0) {
    const empId = String(raw.Employee_ID || "").trim();
    const first = String(raw.first_name || "").trim();
    const middle = String(raw.middle_name || "").trim();
    const last = String(raw.last_name || "").trim();
    const dept = DEPARTMENTS.includes(raw.department) ? raw.department : (String(raw.department || "Operations").trim());
    const loc = LOCATIONS.includes(raw.work_location) ? raw.work_location : "Office";
    const shift = ["1", "2", "3"].includes(String(raw.shift_number).trim()) ? String(raw.shift_number).trim() : "1";
    const hours = Math.max(0, Number(raw.hours_worked) || 0);
    const overtime = Math.max(0, Number(raw.overtime_hours) || 0);
    const hireDate = raw._fromSeedCsv
      ? csvUsDateToSpanish(raw.hire_date)
      : normalizeToSpanishDate(raw.hire_date);

    return {
      _key: raw._key || `${empId}_${first}_${last}_${index}`,
      Employee_ID: empId,
      first_name: first,
      middle_name: middle,
      last_name: last,
      department: dept,
      hours_worked: hours,
      shift_number: shift,
      hire_date: hireDate,
      overtime_hours: overtime,
      work_location: loc
    };
  }

  function parseSeedCsv() {
    const lines = SEED_CSV.trim().split(/\r?\n/);
    const headers = lines[0].split(",");
    const list = [];
    for (let i = 1; i < lines.length; i += 1) {
      const cols = lines[i].split(",");
      if (cols.length < headers.length) continue;
      const obj = { _fromSeedCsv: true };
      headers.forEach((h, idx) => {
        obj[h.trim()] = (cols[idx] || "").trim();
      });
      list.push(normalizeRecord(obj, i));
    }
    return list;
  }

  /* Persistencia y sincronización automática con Google Sheets */
  function loadLocalState() {
    state.scriptUrl = localStorage.getItem(STORAGE_KEYS.SCRIPT_URL) || "";
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || "light";
    applyTheme(savedTheme);

    try {
      const rawJson = localStorage.getItem(STORAGE_KEYS.DATA);
      if (rawJson) {
        const parsed = JSON.parse(rawJson);
        if (Array.isArray(parsed) && parsed.length > 0) {
          state.records = parsed.map((r, idx) => normalizeRecord(r, idx));
          return;
        }
      }
    } catch (_err) {
      // Respaldo con datos semilla
    }

    state.records = parseSeedCsv();
    saveLocalRecords();
  }

  function saveLocalRecords() {
    try {
      localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(state.records));
    } catch (_err) {
      // Ignorar si excede cuota
    }
  }

  async function syncFromSheets(silent = true) {
    if (!state.scriptUrl || state.isSyncing) return;

    state.isSyncing = true;
    try {
      const url = new URL(state.scriptUrl);
      url.searchParams.set("action", "list");
      const res = await fetch(url.toString(), { method: "GET" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();
      if (!payload || !payload.ok || !Array.isArray(payload.records)) {
        throw new Error(payload?.error || "Formato inesperado");
      }

      state.records = payload.records.map((r, idx) => normalizeRecord(r, idx));
      saveLocalRecords();
      renderAll();
      if (!silent) {
        showToast(`Conectado: ${state.records.length} registros cargados desde Google Sheets.`, "success");
      }
    } catch (err) {
      if (!silent) {
        showToast(`Error al conectar con Google Sheets: ${err.message}`, "danger");
      }
    } finally {
      state.isSyncing = false;
    }
  }

  function startAutoSync() {
    if (state.syncTimerId) {
      clearInterval(state.syncTimerId);
    }
    state.syncTimerId = setInterval(() => {
      if (state.scriptUrl && document.visibilityState === "visible") {
        syncFromSheets(true);
      }
    }, AUTO_SYNC_INTERVAL_MS);
  }

  async function pushToSheets(action, recordPayload, originalId = "") {
    if (!state.scriptUrl) return { ok: true, localOnly: true };

    const res = await fetch(state.scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action,
        originalId,
        record: recordPayload
      })
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    if (!payload || !payload.ok) {
      throw new Error(payload?.error || "Error al guardar en Google Sheets");
    }
    return payload;
  }

  /* Tema Claro / Oscuro */
  function applyTheme(theme) {
    const clean = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", clean);
    localStorage.setItem(STORAGE_KEYS.THEME, clean);
    if (dom.themeToggleLabel) {
      dom.themeToggleLabel.textContent = clean === "dark" ? "Claro" : "Oscuro";
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  }

  /* Navegación transversal (Hub, Vista Admin General y Vistas por Departamento) */
  function switchView(viewName, deptFilter = null, scopeMode = null) {
    state.activeView = viewName;

    if (scopeMode !== null) {
      state.scopeMode = scopeMode;
    }
    if (deptFilter !== null) {
      state.filters.department = deptFilter;
      state.page = 1;
    }

    document.body.classList.toggle("is-hub-view", viewName === "hub");

    dom.viewHub.classList.toggle("hidden", viewName !== "hub");
    dom.viewDirectory.classList.toggle("hidden", viewName !== "directory");
    dom.viewShifts.classList.toggle("hidden", viewName !== "shifts");
    dom.viewReports.classList.toggle("hidden", viewName !== "reports");

    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    applyScopeUi();
    updateSidebarDeptState();
    closeMobileSidebar();

    if (viewName === "hub") {
      window.location.hash = "hub";
      renderHub();
    } else if (viewName === "directory") {
      const prefix = state.scopeMode === "department" ? "area=" : "admin=";
      window.location.hash = `${prefix}${encodeURIComponent(state.filters.department)}`;
      renderDirectory();
    } else if (viewName === "shifts") {
      window.location.hash = "shifts";
      renderShiftsView();
    } else if (viewName === "reports") {
      window.location.hash = "reports";
      renderReportsView();
    }
  }

  function applyScopeUi() {
    const isDeptOnly = state.scopeMode === "department" && state.filters.department !== "ALL";
    dom.sidebarDeptSection.classList.toggle("hidden", isDeptOnly);
    dom.deptPillsBar.classList.toggle("hidden", isDeptOnly);

    if (isDeptOnly) {
      dom.sidebarScopeTitle.textContent = `Área: ${state.filters.department}`;
      dom.sidebarScopeDesc.textContent = "Vista dedicada al departamento seleccionado. Actualización automática activa.";
      dom.dirScopeTag.textContent = `VISTA DEPARTAMENTO · ${state.filters.department.toUpperCase()}`;
      dom.dirHeading.textContent = `Personal de ${state.filters.department}`;
      dom.dirSubtitle.textContent = DEPT_DESCRIPTIONS[state.filters.department] || "Listado operativo del departamento.";
    } else {
      dom.sidebarScopeTitle.textContent = "Vista Administrativa";
      dom.sidebarScopeDesc.textContent = "Acceso general consolidado. Actualización automática por cada cambio.";
      dom.dirScopeTag.textContent = "VISTA ADMINISTRATIVA GENERAL";
      dom.dirHeading.textContent = "Directorio de Personal";
      dom.dirSubtitle.textContent = "Control de colaboradores, horas trabajadas, turnos, fechas de ingreso y modalidad de trabajo.";
    }
  }

  function openAdminView(dept = "ALL") {
    state.scopeMode = "admin";
    state.filters.department = dept;
    state.page = 1;
    switchView("directory", dept, "admin");
  }

  function openDepartmentView(dept) {
    state.scopeMode = "department";
    state.filters.department = dept;
    state.page = 1;
    switchView("directory", dept, "department");
  }

  function handleHashRoute() {
    const hash = (window.location.hash || "").replace(/^#/, "");
    if (!hash || hash === "hub") {
      switchView("hub");
      return;
    }
    if (hash === "shifts") {
      switchView("shifts");
      return;
    }
    if (hash === "reports") {
      switchView("reports");
      return;
    }
    if (hash.startsWith("area=")) {
      const dept = decodeURIComponent(hash.slice(5));
      if (DEPARTMENTS.includes(dept)) {
        openDepartmentView(dept);
        return;
      }
    }
    if (hash.startsWith("admin=")) {
      const dept = decodeURIComponent(hash.slice(6));
      const valid = dept === "ALL" || DEPARTMENTS.includes(dept) ? dept : "ALL";
      openAdminView(valid);
      return;
    }
    switchView("hub");
  }

  function updateSidebarDeptState() {
    const counts = getDepartmentCounts(state.records);
    const allBtnCount = document.getElementById("navCountALL");
    if (allBtnCount) allBtnCount.textContent = state.records.length;

    DEPARTMENTS.forEach((dept) => {
      const el = document.getElementById(`navCount${dept}`);
      if (el) el.textContent = counts[dept] || 0;
    });

    document.querySelectorAll(".nav-dept-item").forEach((btn) => {
      const isActive = state.activeView === "directory" && btn.dataset.deptNav === state.filters.department;
      btn.classList.toggle("active", isActive);
    });
  }

  function getDepartmentCounts(list) {
    const map = {};
    DEPARTMENTS.forEach((d) => { map[d] = 0; });
    list.forEach((r) => {
      map[r.department] = (map[r.department] || 0) + 1;
    });
    return map;
  }

  /* Filtrado y ordenamiento */
  function getFilteredRecords(ignoreLocation = false) {
    const term = state.filters.search.trim().toLowerCase();
    const dept = state.filters.department;
    const loc = ignoreLocation ? "ALL" : state.filters.location;
    const shift = state.filters.shift;
    const dist = state.filters.distinction;

    const filtered = state.records.filter((r) => {
      if (dept !== "ALL" && r.department !== dept) return false;
      if (loc !== "ALL" && r.work_location !== loc) return false;
      if (shift !== "ALL" && r.shift_number !== shift) return false;

      if (dist === "OVERTIME_HIGH" && r.overtime_hours < 12) return false;
      if (dist === "OVERTIME_ANY" && r.overtime_hours <= 0) return false;
      if (dist === "FULL_HOURS" && r.hours_worked < 40) return false;
      if (dist === "REDUCED_HOURS" && r.hours_worked >= 32) return false;

      if (term) {
        const haystack = [
          r.Employee_ID,
          r.first_name,
          r.middle_name,
          r.last_name,
          r.department,
          r.work_location,
          r.hire_date
        ].join(" ").toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      switch (state.filters.sortBy) {
        case "name-asc":
          return getFullName(a).localeCompare(getFullName(b), "es");
        case "hours-desc":
          return b.hours_worked - a.hours_worked || a.Employee_ID.localeCompare(b.Employee_ID);
        case "overtime-desc":
          return b.overtime_hours - a.overtime_hours || a.Employee_ID.localeCompare(b.Employee_ID);
        case "hire-desc": {
          const da = parseSpanishDate(a.hire_date)?.getTime() || 0;
          const db = parseSpanishDate(b.hire_date)?.getTime() || 0;
          return db - da;
        }
        case "hire-asc": {
          const da = parseSpanishDate(a.hire_date)?.getTime() || 0;
          const db = parseSpanishDate(b.hire_date)?.getTime() || 0;
          return da - db;
        }
        case "id-asc":
        default:
          return a.Employee_ID.localeCompare(b.Employee_ID);
      }
    });

    return filtered;
  }

  /* Renderizado: Hub Transversal (Vista Admin + Vistas por Departamento) */
  function renderHub() {
    const total = state.records.length;
    const office = state.records.filter((r) => r.work_location === "Office").length;
    const hybrid = state.records.filter((r) => r.work_location === "Hybrid").length;
    const remote = state.records.filter((r) => r.work_location === "Remote").length;
    const counts = getDepartmentCounts(state.records);

    const distRows = DEPARTMENTS.map((dept) => {
      const c = counts[dept] || 0;
      const pct = total ? Math.round((c / total) * 100) : 0;
      return `
        <div class="hub-dist-row">
          <div class="hub-dist-labels">
            <span>${escapeHtml(dept)}</span>
            <span>${c} (${pct}%)</span>
          </div>
          <div class="hub-dist-track">
            <div class="hub-dist-fill" style="width: ${pct}%;"></div>
          </div>
        </div>
      `;
    }).join("");

    dom.hubAdminSection.innerHTML = `
      <div class="hub-admin-card">
        <div>
          <span class="hub-admin-badge">VISTA ADMINISTRATIVA GENERAL</span>
          <h2 class="hub-admin-title">Listado Total de Personal</h2>
          <p class="hub-admin-desc">Acceso integral a todos los departamentos, turnos, reportes consolidados y gestión completa de colaboradores.</p>

          <div class="hub-admin-totals">
            <div>
              <div class="hub-total-big">${total}</div>
              <div class="hub-total-caption">Colaboradores totales</div>
            </div>
            <div class="hub-metric-chip">
              <span>Office</span>
              <strong>${office}</strong>
            </div>
            <div class="hub-metric-chip">
              <span>Hybrid</span>
              <strong>${hybrid}</strong>
            </div>
            <div class="hub-metric-chip">
              <span>Remote</span>
              <strong>${remote}</strong>
            </div>
          </div>

          <button type="button" class="btn btn-primary" id="btnHubEnterAdmin">
            Acceder a vista administrativa
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>
        </div>

        <div class="hub-dist-box">
          <div class="hub-dist-title">Distribución por departamento</div>
          <div class="hub-dist-list">${distRows}</div>
        </div>
      </div>
    `;

    dom.hubDepartmentsGrid.innerHTML = DEPARTMENTS.map((dept, idx) => {
      const list = state.records.filter((r) => r.department === dept);
      const count = list.length;
      const offCount = list.filter((r) => r.work_location === "Office").length;
      const hybCount = list.filter((r) => r.work_location === "Hybrid").length;
      const remCount = list.filter((r) => r.work_location === "Remote").length;
      const iconClass = idx % 2 === 1 ? "is-tertiary" : "";

      return `
        <article class="hub-card">
          <div class="hub-card-top">
            <span class="hub-card-icon ${iconClass}" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </span>
            <span class="hub-count-badge">${count}</span>
          </div>

          <div>
            <h3 class="hub-card-title">${escapeHtml(dept)}</h3>
            <p class="hub-card-desc">${escapeHtml(DEPT_DESCRIPTIONS[dept] || "")}</p>
          </div>

          <div class="hub-metrics-row">
            <div class="hub-metric-chip">
              <span>Office</span>
              <strong>${offCount}</strong>
            </div>
            <div class="hub-metric-chip">
              <span>Hybrid</span>
              <strong>${hybCount}</strong>
            </div>
            <div class="hub-metric-chip">
              <span>Remote</span>
              <strong>${remCount}</strong>
            </div>
          </div>

          <div class="hub-card-foot">
            <button type="button" class="hub-link-btn js-hub-dept" data-dept="${escapeHtml(dept)}">
              <span>Acceder al departamento</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </button>
          </div>
        </article>
      `;
    }).join("");
  }

  /* Renderizado: Directorio de Personal */
  function renderDirectory() {
    dom.activeDeptBanner.textContent = state.filters.department === "ALL"
      ? "Todos los departamentos"
      : `Departamento: ${state.filters.department}`;

    renderDepartmentPills();
    renderKpis();

    const filtered = getFilteredRecords();
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;

    const startIdx = (state.page - 1) * state.pageSize;
    const pageRows = filtered.slice(startIdx, startIdx + state.pageSize);

    if (state.viewMode === "table") {
      dom.tableViewContainer.classList.remove("hidden");
      dom.cardsViewContainer.classList.add("hidden");
      renderTable(pageRows, total, startIdx, totalPages);
    } else {
      dom.tableViewContainer.classList.add("hidden");
      dom.cardsViewContainer.classList.remove("hidden");
      renderCards(pageRows, total, startIdx, totalPages);
    }
  }

  function renderDepartmentPills() {
    const counts = getDepartmentCounts(state.records);
    const pillAll = document.getElementById("pillCountALL");
    if (pillAll) pillAll.textContent = state.records.length;

    DEPARTMENTS.forEach((d) => {
      const el = document.getElementById(`pillCount${d}`);
      if (el) el.textContent = counts[d] || 0;
    });

    dom.deptPillsBar.querySelectorAll(".dept-pill").forEach((pill) => {
      pill.classList.toggle("active", pill.dataset.dept === state.filters.department);
    });
  }

  function renderKpis() {
    const baseList = getFilteredRecords(true);
    const total = baseList.length;
    const office = baseList.filter((r) => r.work_location === "Office").length;
    const hybrid = baseList.filter((r) => r.work_location === "Hybrid").length;
    const remote = baseList.filter((r) => r.work_location === "Remote").length;

    const avgHours = total ? (baseList.reduce((s, r) => s + r.hours_worked, 0) / total).toFixed(1) : "0.0";
    const totalOvertime = baseList.reduce((s, r) => s + r.overtime_hours, 0);

    const pct = (n) => (total ? ((n / total) * 100).toFixed(1) : "0.0");

    dom.kpiTotal.textContent = total;
    dom.kpiAvgHours.textContent = `${avgHours}h prom.`;
    dom.kpiTotalMeta.textContent = state.filters.department === "ALL" ? "Plantilla completa" : state.filters.department;
    dom.kpiOvertimeSum.textContent = `${totalOvertime}h extra`;

    dom.kpiOffice.textContent = office;
    dom.kpiOfficePct.textContent = `${pct(office)}% del total`;
    dom.kpiOfficeBar.style.width = `${pct(office)}%`;

    dom.kpiHybrid.textContent = hybrid;
    dom.kpiHybridPct.textContent = `${pct(hybrid)}% del total`;
    dom.kpiHybridBar.style.width = `${pct(hybrid)}%`;

    dom.kpiRemote.textContent = remote;
    dom.kpiRemotePct.textContent = `${pct(remote)}% del total`;
    dom.kpiRemoteBar.style.width = `${pct(remote)}%`;

    dom.kpiGrid.querySelectorAll(".kpi-card").forEach((card) => {
      const target = card.dataset.kpiFilter;
      card.classList.toggle("active-kpi", state.filters.location === target);
    });
  }

  function renderTable(rows, total, startIdx, totalPages) {
    if (total === 0) {
      dom.tableBody.innerHTML = "";
      dom.emptyState.classList.remove("hidden");
      dom.paginationBar.classList.add("hidden");
      return;
    }

    dom.emptyState.classList.add("hidden");
    dom.paginationBar.classList.remove("hidden");

    dom.tableBody.innerHTML = rows.map((r) => {
      const pct = Math.min(100, Math.round((r.hours_worked / 40) * 100));
      const barClass = r.hours_worked >= 40 ? "is-full" : (r.hours_worked < 32 ? "is-low" : "");
      const otClass = r.overtime_hours >= 15 ? "is-high" : (r.overtime_hours >= 8 ? "is-medium" : "");
      const shiftMeta = SHIFT_INFO[r.shift_number] || SHIFT_INFO["1"];

      return `
        <tr>
          <td><span class="emp-id-badge">${escapeHtml(r.Employee_ID)}</span></td>
          <td>
            <div class="collab-cell">
              <span class="avatar-circle">${escapeHtml(getInitials(r))}</span>
              <div>
                <div class="collab-name">${escapeHtml(getFullName(r))}</div>
                <div class="collab-sub">${escapeHtml(r.department)} · ${escapeHtml(shiftMeta.label)}</div>
              </div>
            </div>
          </td>
          <td><span class="dept-badge">${escapeHtml(r.department)}</span></td>
          <td class="hours-cell">
            <div class="hours-top">
              <span>${r.hours_worked} hrs</span>
              <span class="hours-pct">${pct}%</span>
            </div>
            <div class="hours-track">
              <div class="hours-bar ${barClass}" style="width: ${pct}%;"></div>
            </div>
          </td>
          <td>
            <div class="shift-title">${escapeHtml(shiftMeta.label)}</div>
            <div class="shift-time">${escapeHtml(shiftMeta.schedule)}</div>
          </td>
          <td>
            <div class="date-main">${escapeHtml(r.hire_date)}</div>
            <div class="date-tenure">${escapeHtml(calculateTenure(r.hire_date))}</div>
          </td>
          <td>
            <span class="overtime-badge ${otClass}">+${r.overtime_hours} hrs</span>
          </td>
          <td>
            <span class="location-badge location-${escapeHtml(r.work_location)}">
              <span class="location-dot" aria-hidden="true"></span>
              ${escapeHtml(r.work_location)}
            </span>
          </td>
          <td class="text-right">
            <div class="action-group">
              <button type="button" class="icon-btn icon-btn-sm icon-btn-tertiary js-view-detail" data-key="${escapeHtml(r._key)}" title="Ver ficha" aria-label="Ver ficha de ${escapeHtml(r.Employee_ID)}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              </button>
              <button type="button" class="icon-btn icon-btn-sm js-edit-row" data-key="${escapeHtml(r._key)}" title="Editar" aria-label="Editar ${escapeHtml(r.Employee_ID)}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
              <button type="button" class="icon-btn icon-btn-sm icon-btn-danger js-delete-row" data-key="${escapeHtml(r._key)}" title="Eliminar" aria-label="Eliminar ${escapeHtml(r.Employee_ID)}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");

    const endIdx = Math.min(startIdx + rows.length, total);
    dom.paginationInfo.textContent = `Mostrando ${startIdx + 1} - ${endIdx} de ${total} registros`;
    dom.pageIndicator.textContent = `${state.page} / ${totalPages}`;
    dom.btnPrevPage.disabled = state.page <= 1;
    dom.btnNextPage.disabled = state.page >= totalPages;
  }

  function renderCards(rows, total, startIdx, totalPages) {
    if (total === 0) {
      dom.cardsViewContainer.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1; background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg);">
          <h3>Sin resultados coincidentes</h3>
          <p>Ajusta los filtros o limpia la búsqueda para visualizar tarjetas de personal.</p>
        </div>
      `;
      return;
    }

    const cardsHtml = rows.map((r) => {
      const shiftMeta = SHIFT_INFO[r.shift_number] || SHIFT_INFO["1"];
      const otClass = r.overtime_hours >= 15 ? "is-high" : (r.overtime_hours >= 8 ? "is-medium" : "");
      return `
        <article class="emp-card">
          <div class="emp-card-head">
            <div class="collab-cell">
              <span class="avatar-circle">${escapeHtml(getInitials(r))}</span>
              <div>
                <div class="collab-name">${escapeHtml(getFullName(r))}</div>
                <div class="collab-sub">${escapeHtml(r.Employee_ID)} · ${escapeHtml(r.department)}</div>
              </div>
            </div>
            <span class="location-badge location-${escapeHtml(r.work_location)}">
              <span class="location-dot" aria-hidden="true"></span>
              ${escapeHtml(r.work_location)}
            </span>
          </div>

          <div class="emp-card-meta">
            <div>
              <span>Horas trabajadas</span>
              <strong>${r.hours_worked} hrs</strong>
            </div>
            <div>
              <span>Horas extra</span>
              <strong><span class="overtime-badge ${otClass}">+${r.overtime_hours} hrs</span></strong>
            </div>
            <div>
              <span>Turno</span>
              <strong>${escapeHtml(shiftMeta.label)}</strong>
            </div>
            <div>
              <span>Fecha de ingreso</span>
              <strong>${escapeHtml(r.hire_date)}</strong>
            </div>
          </div>

          <div class="emp-card-foot">
            <span class="collab-sub">${escapeHtml(calculateTenure(r.hire_date))}</span>
            <div class="action-group">
              <button type="button" class="btn btn-secondary btn-sm js-view-detail" data-key="${escapeHtml(r._key)}">Ficha</button>
              <button type="button" class="btn btn-outlined btn-sm js-edit-row" data-key="${escapeHtml(r._key)}">Editar</button>
            </div>
          </div>
        </article>
      `;
    }).join("");

    const navBarHtml = `
      <div class="pagination-bar" style="grid-column: 1 / -1; border: 1px solid var(--border-color); border-radius: var(--radius-md);">
        <div class="pagination-info">Mostrando ${startIdx + 1} - ${Math.min(startIdx + rows.length, total)} de ${total} registros</div>
        <div class="pagination-controls">
          <button type="button" class="btn btn-outlined btn-sm js-card-prev" ${state.page <= 1 ? "disabled" : ""}>Anterior</button>
          <span class="page-indicator">${state.page} / ${totalPages}</span>
          <button type="button" class="btn btn-outlined btn-sm js-card-next" ${state.page >= totalPages ? "disabled" : ""}>Siguiente</button>
        </div>
      </div>
    `;

    dom.cardsViewContainer.innerHTML = cardsHtml + navBarHtml;
  }

  /* Renderizado: Turnos y Horarios */
  function getScopedBaseList() {
    if (state.scopeMode === "department" && state.filters.department !== "ALL") {
      return state.records.filter((r) => r.department === state.filters.department);
    }
    return state.records;
  }

  function renderShiftsView() {
    const base = getScopedBaseList();
    const isDept = state.scopeMode === "department" && state.filters.department !== "ALL";
    dom.shiftsScopeMeta.textContent = isDept ? `Departamento: ${state.filters.department}` : "Turnos 1, 2 y 3";

    dom.shiftsGrid.innerHTML = ["1", "2", "3"].map((shiftNum) => {
      const meta = SHIFT_INFO[shiftNum];
      const list = base.filter((r) => r.shift_number === shiftNum);
      const avg = list.length ? (list.reduce((s, r) => s + r.hours_worked, 0) / list.length).toFixed(1) : "0.0";
      const extra = list.reduce((s, r) => s + r.overtime_hours, 0);

      const breakdownSource = isDept ? LOCATIONS : DEPARTMENTS;
      const breakdownLines = breakdownSource.map((key) => {
        const c = isDept
          ? list.filter((r) => r.work_location === key).length
          : list.filter((r) => r.department === key).length;
        const pct = list.length ? Math.round((c / list.length) * 100) : 0;
        return `
          <div class="bar-chart-row">
            <div class="bar-chart-labels">
              <span>${escapeHtml(key)}</span>
              <span>${c} (${pct}%)</span>
            </div>
            <div class="bar-chart-track">
              <div class="bar-chart-fill" style="width: ${pct}%;"></div>
            </div>
          </div>
        `;
      }).join("");

      return `
        <article class="shift-card">
          <div class="hub-card-top">
            <div>
              <h2 class="hub-card-title">${escapeHtml(meta.label)}</h2>
              <p class="hub-card-desc">${escapeHtml(meta.schedule)} · ${escapeHtml(meta.desc)}</p>
            </div>
            <span class="hub-count-badge">${list.length}</span>
          </div>
          <div class="bar-chart-list">${breakdownLines}</div>
          <div class="hub-card-foot">
            <span>Prom. ${avg}h · ${extra}h extra</span>
            <button type="button" class="btn btn-secondary btn-sm js-open-shift" data-shift="${shiftNum}">Ver personal</button>
          </div>
        </article>
      `;
    }).join("");
  }

  /* Renderizado: Reportes y KPIs */
  function renderReportsView() {
    const base = getScopedBaseList();
    const total = base.length || 1;
    const isDept = state.scopeMode === "department" && state.filters.department !== "ALL";
    dom.reportsScopeMeta.textContent = isDept ? `Departamento: ${state.filters.department}` : "Métricas consolidadas";

    const deptCounts = getDepartmentCounts(base);
    const deptBars = DEPARTMENTS.map((d) => {
      const c = deptCounts[d] || 0;
      const pct = Math.round((c / total) * 100);
      return `
        <div class="bar-chart-row">
          <div class="bar-chart-labels">
            <span>${escapeHtml(d)}</span>
            <span>${c} colaboradores (${pct}%)</span>
          </div>
          <div class="bar-chart-track">
            <div class="bar-chart-fill" style="width: ${pct}%;"></div>
          </div>
        </div>
      `;
    }).join("");

    const locBars = LOCATIONS.map((loc, idx) => {
      const c = base.filter((r) => r.work_location === loc).length;
      const pct = Math.round((c / total) * 100);
      const fillClass = idx === 0 ? "fill-tertiary" : (idx === 2 ? "fill-neutral" : "");
      return `
        <div class="bar-chart-row">
          <div class="bar-chart-labels">
            <span>${escapeHtml(loc)}</span>
            <span>${c} colaboradores (${pct}%)</span>
          </div>
          <div class="bar-chart-track">
            <div class="bar-chart-fill ${fillClass}" style="width: ${pct}%;"></div>
          </div>
        </div>
      `;
    }).join("");

    const topOvertime = [...base]
      .sort((a, b) => b.overtime_hours - a.overtime_hours)
      .slice(0, 6);

    const topRows = topOvertime.map((r) => `
      <tr>
        <td><span class="emp-id-badge">${escapeHtml(r.Employee_ID)}</span></td>
        <td><strong>${escapeHtml(getFullName(r))}</strong></td>
        <td>${escapeHtml(r.department)}</td>
        <td>${r.hours_worked} hrs</td>
        <td><span class="overtime-badge is-high">+${r.overtime_hours} hrs</span></td>
        <td>${escapeHtml(r.hire_date)}</td>
      </tr>
    `).join("");

    dom.reportsContainer.innerHTML = `
      <article class="report-card">
        <h2 class="report-title">Distribución por Departamento</h2>
        <div class="bar-chart-list">${deptBars}</div>
      </article>

      <article class="report-card">
        <h2 class="report-title">Distribución por Modalidad</h2>
        <div class="bar-chart-list">${locBars}</div>
      </article>

      <article class="report-card report-card-full">
        <h2 class="report-title">Mayor Acumulación de Horas Extra</h2>
        <div class="table-responsive">
          <table class="data-table" style="min-width: 640px;">
            <thead>
              <tr>
                <th>ID Empleado</th>
                <th>Colaborador</th>
                <th>Departamento</th>
                <th>Horas trabajadas</th>
                <th>Horas extra</th>
                <th>Fecha de ingreso</th>
              </tr>
            </thead>
            <tbody>${topRows}</tbody>
          </table>
        </div>
      </article>
    `;
  }

  function renderAll() {
    updateSidebarDeptState();
    if (state.activeView === "hub") renderHub();
    if (state.activeView === "directory") renderDirectory();
    if (state.activeView === "shifts") renderShiftsView();
    if (state.activeView === "reports") renderReportsView();
  }

  /* Modales: CRUD y Ficha */
  function openModal(modalEl) {
    modalEl.classList.remove("hidden");
  }

  function closeModal(modalEl) {
    modalEl.classList.add("hidden");
  }

  function openFormModal(record = null) {
    dom.formErrorMsg.classList.add("hidden");
    dom.formErrorMsg.textContent = "";

    if (record) {
      dom.formModalTitle.textContent = `Editar Registro · ${record.Employee_ID}`;
      dom.formModalSubtitle.textContent = "Actualiza los datos del colaborador y guarda los cambios.";
      dom.fieldOriginalId.value = record._key;
      dom.fieldEmployeeId.value = record.Employee_ID;
      dom.fieldDepartment.value = record.department;
      dom.fieldFirstName.value = record.first_name;
      dom.fieldMiddleName.value = record.middle_name;
      dom.fieldLastName.value = record.last_name;
      dom.fieldLocation.value = record.work_location;
      dom.fieldShift.value = record.shift_number;
      dom.fieldHireDate.value = record.hire_date;
      dom.fieldHours.value = record.hours_worked;
      dom.fieldOvertime.value = record.overtime_hours;
    } else {
      dom.formModalTitle.textContent = "Nuevo Registro de Personal";
      dom.formModalSubtitle.textContent = "Los cambios se actualizan automáticamente en la hoja de Google Sheets.";
      dom.employeeForm.reset();
      dom.fieldOriginalId.value = "";
      dom.fieldEmployeeId.value = generateNextEmployeeId();
      if (state.filters.department !== "ALL") {
        dom.fieldDepartment.value = state.filters.department;
      }
      const now = new Date();
      dom.fieldHireDate.value = `${pad2(now.getDate())}/${pad2(now.getMonth() + 1)}/${now.getFullYear()}`;
      dom.fieldHours.value = "40";
      dom.fieldOvertime.value = "0";
    }

    openModal(dom.modalEmployeeForm);
    dom.fieldFirstName.focus();
  }

  function generateNextEmployeeId() {
    let num;
    do {
      num = Math.floor(1000 + Math.random() * 9000);
    } while (state.records.some((r) => r.Employee_ID === `EMP${num}`));
    return `EMP${num}`;
  }

  function openDetailModal(record) {
    state.activeDetailKey = record._key;
    const shiftMeta = SHIFT_INFO[record.shift_number] || SHIFT_INFO["1"];
    dom.detailModalTitle.textContent = getFullName(record);
    dom.detailModalSubtitle.textContent = `${record.Employee_ID} · ${record.department}`;

    dom.detailModalBody.innerHTML = `
      <div class="detail-header-box">
        <span class="avatar-circle" style="width: 48px; height: 48px; font-size: 16px;">${escapeHtml(getInitials(record))}</span>
        <div>
          <div class="collab-name" style="font-size: 16px;">${escapeHtml(getFullName(record))}</div>
          <div class="collab-sub">${escapeHtml(record.department)} · ${escapeHtml(record.work_location)}</div>
        </div>
      </div>
      <div class="detail-grid">
        <div class="detail-item"><span>ID Empleado</span><strong>${escapeHtml(record.Employee_ID)}</strong></div>
        <div class="detail-item"><span>Departamento</span><strong>${escapeHtml(record.department)}</strong></div>
        <div class="detail-item"><span>Modalidad</span><strong>${escapeHtml(record.work_location)}</strong></div>
        <div class="detail-item"><span>Turno</span><strong>${escapeHtml(shiftMeta.label)} (${escapeHtml(shiftMeta.schedule)})</strong></div>
        <div class="detail-item"><span>Horas trabajadas</span><strong>${record.hours_worked} hrs</strong></div>
        <div class="detail-item"><span>Horas extra</span><strong>+${record.overtime_hours} hrs</strong></div>
        <div class="detail-item"><span>Fecha de ingreso</span><strong>${escapeHtml(record.hire_date)}</strong></div>
        <div class="detail-item"><span>Antigüedad</span><strong>${escapeHtml(calculateTenure(record.hire_date))}</strong></div>
      </div>
    `;

    openModal(dom.modalEmployeeDetail);
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    dom.formErrorMsg.classList.add("hidden");

    const editKey = dom.fieldOriginalId.value.trim();
    const empId = dom.fieldEmployeeId.value.trim().toUpperCase();
    const first = dom.fieldFirstName.value.trim();
    const middle = dom.fieldMiddleName.value.trim();
    const last = dom.fieldLastName.value.trim();
    const dept = dom.fieldDepartment.value;
    const loc = dom.fieldLocation.value;
    const shift = dom.fieldShift.value;
    const hireDate = dom.fieldHireDate.value.trim();
    const hours = Number(dom.fieldHours.value);
    const overtime = Number(dom.fieldOvertime.value);

    if (!empId || !first || !last) {
      return showFormError("Completa ID Empleado, Nombre y Apellido.");
    }
    if (!parseSpanishDate(hireDate)) {
      return showFormError("Ingresa una fecha válida en formato dd/mm/yyyy.");
    }
    if (Number.isNaN(hours) || hours < 0 || hours > 80) {
      return showFormError("Las horas trabajadas deben estar entre 0 y 80.");
    }
    if (Number.isNaN(overtime) || overtime < 0 || overtime > 60) {
      return showFormError("Las horas extra deben estar entre 0 y 60.");
    }

    const payloadRecord = {
      Employee_ID: empId,
      first_name: first,
      middle_name: middle,
      last_name: last,
      department: dept,
      hours_worked: hours,
      shift_number: shift,
      hire_date: hireDate,
      overtime_hours: overtime,
      work_location: loc
    };

    try {
      if (editKey) {
        const idx = state.records.findIndex((r) => r._key === editKey);
        if (idx === -1) return showFormError("Registro no encontrado.");
        const originalEmpId = state.records[idx].Employee_ID;
        await pushToSheets("update", payloadRecord, originalEmpId);
        state.records[idx] = normalizeRecord({ ...payloadRecord, _key: editKey }, idx);
        showToast(`Registro ${empId} actualizado correctamente.`, "success");
      } else {
        await pushToSheets("create", payloadRecord);
        const created = normalizeRecord(payloadRecord, state.records.length);
        state.records.unshift(created);
        showToast(`Registro ${empId} agregado al directorio.`, "success");
      }

      saveLocalRecords();
      closeModal(dom.modalEmployeeForm);
      renderAll();
      if (state.scriptUrl) {
        syncFromSheets(true);
      }
    } catch (err) {
      showFormError(`Error al sincronizar: ${err.message}`);
    }
  }

  function showFormError(msg) {
    dom.formErrorMsg.textContent = msg;
    dom.formErrorMsg.classList.remove("hidden");
  }

  function openDeleteConfirm(record) {
    state.pendingDeleteKey = record._key;
    dom.deleteConfirmText.textContent = `¿Deseas eliminar a ${getFullName(record)} (${record.Employee_ID}) del listado?`;
    openModal(dom.modalConfirmDelete);
  }

  async function executeDelete() {
    const key = state.pendingDeleteKey;
    if (!key) return;
    const idx = state.records.findIndex((r) => r._key === key);
    if (idx === -1) return;

    const target = state.records[idx];
    try {
      await pushToSheets("delete", target, target.Employee_ID);
      state.records.splice(idx, 1);
      saveLocalRecords();
      closeModal(dom.modalConfirmDelete);
      state.pendingDeleteKey = null;
      renderAll();
      showToast(`Registro ${target.Employee_ID} eliminado.`, "success");
      if (state.scriptUrl) {
        syncFromSheets(true);
      }
    } catch (err) {
      showToast(`No se pudo eliminar en Google Sheets: ${err.message}`, "danger");
    }
  }

  /* Notificaciones Toast */
  function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${type === "success" ? "toast-success" : (type === "danger" ? "toast-danger" : "")}`;
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3600);
  }

  function openMobileSidebar() {
    dom.sidebar.classList.add("open");
    dom.sidebarBackdrop.classList.add("open");
  }

  function closeMobileSidebar() {
    dom.sidebar.classList.remove("open");
    dom.sidebarBackdrop.classList.remove("open");
  }

  function clearAllFilters() {
    state.filters.search = "";
    state.filters.location = "ALL";
    state.filters.shift = "ALL";
    state.filters.distinction = "ALL";
    state.filters.sortBy = "id-asc";
    state.page = 1;

    dom.globalSearchInput.value = "";
    dom.dirSearchInput.value = "";
    dom.filterLocation.value = "ALL";
    dom.filterShift.value = "ALL";
    dom.filterDistinction.value = "ALL";
    dom.sortBy.value = "id-asc";
    renderDirectory();
  }

  /* Enlace de eventos */
  function bindEvents() {
    window.addEventListener("hashchange", handleHashRoute);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && state.scriptUrl) {
        syncFromSheets(true);
      }
    });

    dom.btnMobileMenu.addEventListener("click", openMobileSidebar);
    dom.sidebarBackdrop.addEventListener("click", closeMobileSidebar);
    dom.btnThemeToggle.addEventListener("click", toggleTheme);

    dom.brandHomeLink.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("hub");
    });

    dom.btnOpenHub.addEventListener("click", () => switchView("hub"));
    dom.btnBackToHub.addEventListener("click", () => switchView("hub"));

    dom.btnConfigApi.addEventListener("click", () => {
      dom.inputScriptUrl.value = state.scriptUrl;
      openModal(dom.modalSheetsConfig);
    });

    dom.sheetsConfigForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const rawUrl = dom.inputScriptUrl.value.trim();
      state.scriptUrl = rawUrl;
      localStorage.setItem(STORAGE_KEYS.SCRIPT_URL, rawUrl);
      closeModal(dom.modalSheetsConfig);
      if (rawUrl) {
        await syncFromSheets(false);
        startAutoSync();
      } else {
        showToast("URL limpiada. Operando con respaldo de prueba local.", "info");
      }
    });

    dom.btnResetDemoData.addEventListener("click", () => {
      state.records = parseSeedCsv();
      saveLocalRecords();
      renderAll();
      closeModal(dom.modalSheetsConfig);
      showToast("Datos de prueba restaurados (220 registros).", "success");
    });

    // Navegación sidebar
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    document.querySelectorAll(".nav-dept-item").forEach((btn) => {
      btn.addEventListener("click", () => openAdminView(btn.dataset.deptNav));
    });

    // Click en Hub: Vista Administrativa General o Vistas por Departamento
    dom.hubAdminSection.addEventListener("click", (e) => {
      if (e.target.closest("#btnHubEnterAdmin")) {
        openAdminView("ALL");
      }
    });

    dom.hubDepartmentsGrid.addEventListener("click", (e) => {
      const btn = e.target.closest(".js-hub-dept");
      if (btn) openDepartmentView(btn.dataset.dept);
    });

    // Búsqueda global sincronizada
    dom.globalSearchInput.addEventListener("input", (e) => {
      state.filters.search = e.target.value;
      dom.dirSearchInput.value = e.target.value;
      state.page = 1;
      if (state.activeView !== "directory") {
        switchView("directory", state.filters.department, state.scopeMode);
      } else {
        renderDirectory();
      }
    });

    dom.dirSearchInput.addEventListener("input", (e) => {
      state.filters.search = e.target.value;
      dom.globalSearchInput.value = e.target.value;
      state.page = 1;
      renderDirectory();
    });

    // Filtros directorio
    dom.filterLocation.addEventListener("change", (e) => {
      state.filters.location = e.target.value;
      state.page = 1;
      renderDirectory();
    });

    dom.filterShift.addEventListener("change", (e) => {
      state.filters.shift = e.target.value;
      state.page = 1;
      renderDirectory();
    });

    dom.filterDistinction.addEventListener("change", (e) => {
      state.filters.distinction = e.target.value;
      state.page = 1;
      renderDirectory();
    });

    dom.sortBy.addEventListener("change", (e) => {
      state.filters.sortBy = e.target.value;
      state.page = 1;
      renderDirectory();
    });

    dom.btnClearFilters.addEventListener("click", clearAllFilters);
    dom.btnEmptyReset.addEventListener("click", clearAllFilters);

    // KPIs interactivos
    dom.kpiGrid.addEventListener("click", (e) => {
      const card = e.target.closest(".kpi-card");
      if (!card) return;
      const targetLoc = card.dataset.kpiFilter;
      state.filters.location = state.filters.location === targetLoc ? "ALL" : targetLoc;
      dom.filterLocation.value = state.filters.location;
      state.page = 1;
      renderDirectory();
    });

    // Píldoras departamento (solo en Vista Administrativa General)
    dom.deptPillsBar.addEventListener("click", (e) => {
      const pill = e.target.closest(".dept-pill");
      if (!pill) return;
      openAdminView(pill.dataset.dept);
    });

    // Alternar Tabla / Tarjetas
    dom.btnViewTable.addEventListener("click", () => {
      state.viewMode = "table";
      dom.btnViewTable.classList.add("active");
      dom.btnViewCards.classList.remove("active");
      renderDirectory();
    });

    dom.btnViewCards.addEventListener("click", () => {
      state.viewMode = "cards";
      dom.btnViewCards.classList.add("active");
      dom.btnViewTable.classList.remove("active");
      renderDirectory();
    });

    // Paginación
    dom.pageSizeSelect.addEventListener("change", (e) => {
      state.pageSize = Number(e.target.value) || 15;
      state.page = 1;
      renderDirectory();
    });

    dom.btnPrevPage.addEventListener("click", () => {
      if (state.page > 1) {
        state.page -= 1;
        renderDirectory();
      }
    });

    dom.btnNextPage.addEventListener("click", () => {
      state.page += 1;
      renderDirectory();
    });

    dom.cardsViewContainer.addEventListener("click", (e) => {
      if (e.target.closest(".js-card-prev") && state.page > 1) {
        state.page -= 1;
        renderDirectory();
        return;
      }
      if (e.target.closest(".js-card-next")) {
        state.page += 1;
        renderDirectory();
        return;
      }
      const detailBtn = e.target.closest(".js-view-detail");
      if (detailBtn) {
        const rec = state.records.find((r) => r._key === detailBtn.dataset.key);
        if (rec) openDetailModal(rec);
        return;
      }
      const editBtn = e.target.closest(".js-edit-row");
      if (editBtn) {
        const rec = state.records.find((r) => r._key === editBtn.dataset.key);
        if (rec) openFormModal(rec);
      }
    });

    // Eventos en tabla
    dom.tableBody.addEventListener("click", (e) => {
      const detailBtn = e.target.closest(".js-view-detail");
      if (detailBtn) {
        const rec = state.records.find((r) => r._key === detailBtn.dataset.key);
        if (rec) openDetailModal(rec);
        return;
      }
      const editBtn = e.target.closest(".js-edit-row");
      if (editBtn) {
        const rec = state.records.find((r) => r._key === editBtn.dataset.key);
        if (rec) openFormModal(rec);
        return;
      }
      const delBtn = e.target.closest(".js-delete-row");
      if (delBtn) {
        const rec = state.records.find((r) => r._key === delBtn.dataset.key);
        if (rec) openDeleteConfirm(rec);
      }
    });

    // Vista Turnos -> Ir al directorio filtrado por turno respetando alcance
    dom.shiftsGrid.addEventListener("click", (e) => {
      const btn = e.target.closest(".js-open-shift");
      if (!btn) return;
      state.filters.shift = btn.dataset.shift;
      dom.filterShift.value = btn.dataset.shift;
      if (state.scopeMode === "department" && state.filters.department !== "ALL") {
        openDepartmentView(state.filters.department);
      } else {
        openAdminView("ALL");
      }
    });

    // Alta / Edición / Eliminación
    dom.btnNewEmployee.addEventListener("click", () => openFormModal(null));
    dom.employeeForm.addEventListener("submit", handleFormSubmit);
    dom.btnConfirmDeleteAction.addEventListener("click", executeDelete);

    dom.btnDetailEdit.addEventListener("click", () => {
      const rec = state.records.find((r) => r._key === state.activeDetailKey);
      closeModal(dom.modalEmployeeDetail);
      if (rec) openFormModal(rec);
    });

    // Auto-formato dd/mm/yyyy
    dom.fieldHireDate.addEventListener("input", (e) => {
      let digits = e.target.value.replace(/\D/g, "").slice(0, 8);
      if (digits.length > 4) {
        digits = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
      } else if (digits.length > 2) {
        digits = `${digits.slice(0, 2)}/${digits.slice(2)}`;
      }
      e.target.value = digits;
    });

    // Cerrar modales
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.dataset.closeModal);
        if (target) closeModal(target);
      });
    });

    document.querySelectorAll(".modal-overlay").forEach((overlay) => {
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closeModal(overlay);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-overlay:not(.hidden)").forEach((m) => closeModal(m));
      }
    });
  }

  /* Inicialización */
  function init() {
    collectDom();
    loadLocalState();
    bindEvents();
    handleHashRoute();
    if (state.scriptUrl) {
      syncFromSheets(true);
      startAutoSync();
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();