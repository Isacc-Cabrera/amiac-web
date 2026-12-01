#!/usr/bin/env python3
"""Genera public/assets/js/data.js con el contenido base capturado de amiac.org (30-nov-2026).
El importador (scripts/importar-contenido.mjs) lo sobrescribe con el contenido completo."""
import json, os, re

M = "343|Víctor Vázquez Adame|jpg;342|Miriam Padilla Espinosa|jpg;341|Guillermo Gómez Abascal|jpg;340|Juan González Cardoso|jpg;339|Javier Alarcón Irigoyen|jpg;338|Gerardo Elías Navarrete Terán|jpg;337|Adrián Lira Beltrán|jpg;336|Esteban García Flores|jpg;335|Carlos Perea Camacho|jpg;334|Cynthia Solís Arredonddo|jpg;333|Héctor Benítez Pérez|jpg;332|Erika Sánchez Chablé|jpg;254|José Alberto Domingo Incera Diéguez|jpeg;327|Alejandro López de la Peña|jpeg;280|Carlos Gershenson García|jpeg;204|Víctor Alejandro Báez Puente|jpg;315|Luz María Castañeda Ponce de León|png;251|Demetrio Fabián García Nocetti|jpg;319|Esther Martínez González|jpeg;294|Carlos Roberto de Jesús Duarte Muñoz|jpeg;214|Arturo Niño Solís|jpg;61|Lucía Domville (Andrade Barrenechea)|jpg;330|Jesús Antonio Ochoa Méndez|jpeg;276|Gloria Quintanilla|jpg;271|Marcela Peñaloza Báez|jpeg;131|Guillermo Manuel Mallén Fullerton|jpg;24|José Antonio Echenique García|jpg;264|Ernesto Riestra Martínez|jpg;252|Luis Pineda Cortes|jpg;288|Humberto Carrillo Calvet|jpg;266|Raul Miranda Romero|jpeg;201|Erik Huesca Morales|png;210|Jorge Humberto Torres Antuñano|png;318|Fatima Lechuga Blanco|jpg;298|Salma Leticia Jalife Villalón|jpg;305|Javier Ortiz Hernández|jpeg;297|Víctor Salamanca Silva|jpg;307|Emilia Militza Basualdo Salinas|jpg;281|Luis Miguel Martínez Cervantes|jpg;159|Erasmo Marín Córdova|jpg;317|Javier Juárez Mojica|jpg;213|Guillermo Levine Gutiérrez|jpg;331|Anibal Bustillo Leal|jpg;311|Alejandra Pineda Villegas|jpg;295|Víctor Álvarez Castorela|jpeg;272|Francisco David Mejía Rodríguez|png;313|Jorge Fernando Negrete Pacheco|png;291|José Carlos Morales Álvarez|jpg;304|Baltazar Rodríguez Tellez|jpg;156|Cristina Loyo Varela|jpg;7|Enrique O Díaz Cerón|png;193|Alejandro Pisanty Baruch|jpg;325|Marina Alicia San Martín Rebolloso|png;326|Ana Laura Chalico Tenorio|jpeg;314|José Luis Ponce López|png;11|Cirilo José Luis Mora Castro|png;274|Julieta Palma Anda|jpg;300|Alejandra Herrera Mendoza|jpeg;328|Edder Espinosa Arellano|jpeg;34|Adolfo Guzmán Arenas|jpeg;323|Carmen Humberta de Jésús Díaz Novelo|jpg;301|Mariana Pérez-Vargas Obregón|jpg;310|Elizabeth Zamanta Anguiano Rodríguez|jpg;303|Germán Escorcia Saldarriaga|jpg;324|Laura Jácome Madariaga|jpg;286|Rafael Fernández Corro|jpg;263|Carmen Enedina Rodríguez Armenta|jpeg;309|Jorge Humberto Torres Jiménez|png;316|Alexandra Montserrat Alatorre Gutiérrez|jpg;308|César Raúl Cárdenas Pérez|jpg;322|Netzer Gabriel Díaz Jaime|png;177|Hanna Jadwiga Oktaba|jpeg;292|Guillermo Antonio Medina Flores|jpeg;329|Jorge Luis Pedroza Rivera|jpeg;267|Javier González Durazo|jpg;283|Luis Ángel Rodríguez Alemán|jpeg;262|Humberto López Gallegos|jpg;171|Carlos Zozaya Gorostiza|jpg;293|Alejandro Ulises Mendoza Pérez|jpeg;2|Enzo Molino Ravetto|jpg;312|Mauricio Corona Chavez|png;287|Katya Rodríguez Vázquez|jpg;290|Dan Ostrosky Shejet|jpeg;289|Sergio Alcocer|jpg;278|Humberto Sossa|jpg;255|Rafael Bernal Arce|jpg;253|Fernando Galindo Soria|jpeg;320|Jorge Arturo Pérez Morales|jpg;155|Francisco Cervantes Pérez|jpeg;273|Sergio Carrera Riva Palacio|jpeg"

E = """2026-09-24|Asamblea General Anual 2026|038-0222.jpg|
2026-09-10|50 años, usuarios, botes y bates (una reflexión)|037-0224.jpeg|20260910_50_botesybates.mp4
2026-08-13|Gobernanza de la Inteligencia Artificial|035-0195.jpg|20260813_Gobernanza_IA.mp4
2026-07-16|Criptografía que sostiene al mundo. Fundamentos, retos y situación en México|034-0194.png|20260716_CriptografiaMexico.mp4
2026-06-04|Lo artificial de la inserción ocupacional|033-0191.jpg|20260604_LoArtificialOcupacional.mp4
2026-05-14|Dirigir en tiempos de Inteligencias híbridas|032-0173.jpeg|20260514_InteligenciasHibridas.mp4
2026-04-16|Autoría en la era de la inteligencia artificial: criterios de la SCNJ y tendencias globales|031-0172.jpg|20260416_AutoriaenEraIA.mp4
2026-03-13|8M - Diálogos en Tecnología|030-0165.jpg|wKPUnjCifSo
2026-02-26|Capital Humano en Ciberseguridad. Cumbre de ciberseguridad Mx|029-0109.jpeg|
2026-02-12|50 años de enseñanza de la Programación: Experiencias de los miembros|028-0106.jpeg|20260211_50AnivProg.mp4
2026-01-09|Ciberseguridad Cognitiva en los conflictos modernos|027-0100.jpeg|CiberseguridadCognitiva.mp4
2025-11-27|Asamblea General Anual 2025|026-0092.jpg|Asamblea2025.mp4
2025-10-16|Tecnologías de la Información e IA aplicadas al conocimiento del cliente y lavado de dinero|025-0090.jpg|
2025-09-11|Agentes de IA y su impacto en la nueva fuerza laboral|024-0089.jpg|20250911-Agentes-FuerzaLaboral.mp4
2025-08-21|Tendencias y Desafíos clave para los operadores de Telecomunicaciones|023-0088.png|20250821_Telecomm.mp4
2025-06-12|Machine Learning en el Borde para el Internet de las Cosas|022-0087.png|20250612-ML-IoT.mp4
2025-05-08|La Política de TIC en México: desde 1995 a la actualidad, algunas buenas prácticas y reflexiones|021-0086.png|
2025-04-10|Ciencia de Datos y Redes Neuronales|020-0077.png|
2025-03-20|8vo Foro AMIAC 8M|018-0075.png|
2025-02-13|5G como Generador de Valor|017-0074.png|
2025-01-23|Hacia una década de transformación inclusiva y colaborativa en la educación superior a través de tecnología|016-0064.jpg|AMIAC20250123.mp4
2024-11-21|Asamblea General Anual 2024||"""

P = "1976-1978|Victorio Sánchez López;1978-1980|Enzo Molino Ravetto;1980-1982|Eduardo Durán Portilla;1982-1984|Eduardo Philips Olmedo;1984-1986|Enrique Díaz Cerón;1986-1988|Ramón Bacelis Esteva;1988-1990|Antonio Ayestarán Ruíz;1990-1992|Lucía Andrade de Domville;1992-1994|Mario Villalobos Guerrero;1994-1996|Guillermo Mallén Fullerton;1996-1999|Erasmo Marín Córdova;1999-2002|Mario Fosado Peñaloza;2002-2010|Carlos Zozaya Gorostiza;2010-2013|Francisco Cervantes Pérez;2013-2016|Erik Huesca Morales;2016-2019|Demetrio Fabián García Nocetti;2019-2023|Francisco David Mejía Rodríguez;2023-2026|Rafael Fernández Corro"

def gente(s):
    return [dict(zip(("nombre", "cargo", "foto"), x.split("|")), semblanza="") for x in s.strip().split("\n")]

DIRECTIVO = [
 {"periodo": "2023-2026", "integrantes": gente("""Rafael Fernández Corro|Presidente|img/miembro/rafaelfernandezcorro.jpg
Alejandra Herrera Mendoza|Vicepresidenta|img/miembro/alejandraherreramendoza.jpeg
José Carlos Morales|Secretario|img/miembro/josecarlosmorales.jpg
Jesús Ochoa Méndez|Tesorero|img/miembro/jesusochoamendez.jpg
Esther Martínez|Vocal|img/miembro/esthermartinezgonzalez.jpg
Luis Miguel Martínez Cervantes|Vocal|img/miembro/luismiguelmartinezcervantes.jpg
Mariana Pérez Vargas|Vocal|img/miembro/marianaperezvargas.jpg
Zamanta Anguiano Rodríguez|Vocal|img/miembro/zamantaanguiano.jpg""")},
 {"periodo": "2019-2023", "integrantes": gente("""David Mejía Rodríguez|Presidente|img/miembro/davidmejiarodriguez.jpg
Rafael Fernández Corro|Vicepresidente|img/miembro/rafaelfernandezcorro.jpg
Humberto López Gallegos|Secretario|img/miembro/humbertolopezgallegos.jpg
José Carlos Morales|Tesorero|img/miembro/josecarlosmorales.jpg
Julieta Palma Anda|Secretaria de Vinculación|img/miembro/julietapalmaanda.jpg""")},
 {"periodo": "2016-2019", "integrantes": gente("""Demetrio Fabián García Nocetti|Presidente|img/miembro/fabiangarcianocetti.jpg
David Mejía Rodríguez|Vicepresidente|img/miembro/davidmejiarodriguez.jpg
Sergio Carrera Riva Palacio|Secretario|img/miembro/sergiocarrerarivapalacio.jpg
Marcela Peñaloza Báez|Tesorero|img/miembro/marcelapenalozabaez.jpg""")},
]
ASESOR = gente("""Enzo Molino Ravetto|Presidente 1978-1980|img/presidentes/EnzoMolino.jpg
Guillermo Manuel Mallén Fullerton|Presidente 1994-1996|img/presidentes/GuillermoMallen.png
Carlos Zozaya Gorostiza|Presidente 2002-2010|img/presidentes/CarlosZozaya.jpg
Francisco Cervantes Pérez|Presidente 2010-2013|img/presidentes/FranciscoCervantesPerez.jpg
Erik Huesca Morales|Presidente 2013-2016|img/presidentes/ErikHuesca.jpg
Fabián García Nocetti|Presidente 2016-2019|img/presidentes/FabianGarciaNocetti.jpg
David Mejía Rodríguez|Presidente 2019-2023|img/presidentes/DavidMejia.jpg
Rafael Fernández Corro|Presidente 2023-2026|img/presidentes/RafaelFernandez.jpg""")

def docs(s):
    return [dict(zip(("titulo", "url"), x.split("|"))) for x in s.strip().split("\n")]

PUB = "uploads/pdf/publicaciones/"
A1 = "uploads/pdf/ActanombramientoConsejoDirectivo2023-2026yEstatutos/"
A2 = "uploads/pdf/ActasyEstatutosanteriores/"
DOCUMENTOS = {
 "publicaciones": [
  {"grupo": "2.º libro AMIAC", "items": docs(f"El futuro de la informática en México (texto completo)|{PUB}2oLibroAMIAC-ElfuturodelainformáticaenMéxico.pdf")},
  {"grupo": "1.er libro AMIAC", "items": docs(f"""Reflexiones de la Academia Mexicana de Informática a los 40 años de su fundación (texto completo)|{PUB}201702amiac1erlibroreflexioneselectronicocompletolibro.pdf
Invitación a la presentación del 1.er libro, CONACYT|{PUB}201702-amiac-presentacion_libro_conacyt.pdf
Contrato de cesión de derechos UDG - AMIAC|{PUB}2016-contrato_libro_amiac_udg.pdf""")},
  {"grupo": "Seminarios de Informática “Sergio Beltrán”", "items": docs(f"""Segundo Seminario de Informática Sergio Beltrán, Morelos|{PUB}20180613programaseminarioinformaticamorelos.pdf
Primer Seminario de Informática Sergio Beltrán, Morelos|{PUB}201706seminarioinformaticasergiobeltran.pdf""")},
 ],
 "estatutos": [
  {"grupo": "Actas de Asamblea, Consejo Directivo 2023-2026 y Estatutos", "items": docs(f"""Acta Asamblea General 2025|{A1}2025_actaasambleageneral.pdf
Acta Consejo Directivo 2023-2026|{A1}2024_actaconsejodirectivo_2023_2026amiac.pdf
Estatutos de la AMIAC|{A1}201405-estatutos_de_la_amiac.pdf""")},
  {"grupo": "Actas y Estatutos anteriores", "items": docs(f"""Acta Consejo Directivo 2019-2023|uploads/pdf/ActanombramientoConsejoDirectivo2019-2022/20200930actaconsejodirectivo_2019_223amiacc.pdf
Acta 2019 Asamblea General|{A2}20200812acta2019_asambleageneralnombrecorregido.pdf
Protocolización Acta Asamblea General de Asociados|{A2}20191126amiac_protocolizactaasambleaasoc_libro_1048_2015.pdf
Asamblea General de Asociados AMIAC|{A2}20191021asambleagralasoc_amiac.pdf
Consejo 2018|{A2}201703acta2018consejoanterior.pdf
Estatutos AMIAC 1|{A2}199906-amiac-estatutos.pdf
Estatutos AMIAC 2|{A2}199804-amiac-estatutos.pdf
Boletín AMIAC Estatutos|{A2}1978-boletin_amiac-estatutos.pdf
Acta Constitución AMIAC|{A2}197609--acta_constitución_academia-amiac.pdf""")},
 ],
}

miembros = []
for x in M.split(";"):
    num, nombre, ext = x.split("|")
    miembros.append({"num": int(num), "nombre": nombre, "foto": f"img/miembro/numero/{int(num):04d}.{ext}", "semblanza": ""})
miembros.sort(key=lambda m: -m["num"])

eventos = []
for i, line in enumerate(E.strip().split("\n")):
    fecha, titulo, img, vid = line.split("|")
    ev = {"id": f"{fecha}-{i}", "titulo": titulo, "fecha": fecha, "imagen": f"img/eventos/{img}" if img else "",
          "video": "", "youtube": "", "resenia": "", "expositores": [], "fotos": []}
    if vid:
        if "." in vid: ev["video"] = "multimediaEventos/" + vid
        else: ev["youtube"] = vid
    eventos.append(ev)

DATA = {
 "meta": {"mediaBase": "https://amiac.org/", "vistaPrevia": True, "sitioOficial": "https://amiac.org/", "actualizado": "2026-11-30",
          "origen": "semilla", "contacto": {"email": "contacto@amiac.org"},
          "redes": {"Facebook": "https://www.facebook.com/AMIACoficial/", "Instagram": "https://www.instagram.com/amiac_oficial/",
                    "LinkedIn": "https://www.linkedin.com/company/amiac-oficial/", "X": "https://x.com/amiac_oficial"}},
 "proximoEvento": {"titulo": "Sesión mensual AMIAC", "fecha": "Próximamente", "imagen": ""},
 "eventos": eventos,
 "miembros": miembros,
 "consejos": {"directivo": DIRECTIVO, "asesor": ASESOR},
 "presidencias": [dict(zip(("periodo", "nombre"), x.split("|"))) for x in P.split(";")],
 "documentos": DOCUMENTOS,
 "avisoPrivacidad": [],
}
out = os.path.join(os.path.dirname(__file__), "..", "public", "assets", "js", "data.js")
os.makedirs(os.path.dirname(out), exist_ok=True)
with open(out, "w", encoding="utf-8") as f:
    f.write("/* Contenido del sitio. Lo genera scripts/importar-contenido.mjs; no editar a mano. */\nwindow.AMIAC_DATA = ")
    json.dump(DATA, f, ensure_ascii=False, indent=1)
    f.write(";\n")
print(len(miembros), "miembros,", len(eventos), "eventos ->", os.path.normpath(out))
