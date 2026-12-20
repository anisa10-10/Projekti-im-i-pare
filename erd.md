
# AIRWATCH KOSOVA
# ENTITY RELATIONSHIP DIAGRAM (ERD)

## 1. Përshkrimi
ERD paraqet organizimin logjik të të dhënave në aplikacionin AIRWATCH KOSOVA.

## 2. Entiteti STATION

Ky entitet ruan informacionet për secilin stacion të monitorimit të cilësisë së ajrit.

| Atributi | Tipi i të dhënave | Përshkrimi |
|---|---|---|
| id | Number | Identifikues unik |
| city | String | Emri i qytetit |
| lat | Number | Gjerësia gjeografike |
| lng | Number | Gjatësia gjeografike |
| aqi | Number | Indeksi i cilësisë së ajrit |
| pm25 | Number | Grimcat PM2.5 |
| pm10 | Number | Grimcat PM10 |
| no2 | Number | Dioksidi i azotit |

## 3. Primary Key
Atributi `id` shërben si Primary Key, sepse çdo stacion ka identifikuesin e vet unik.

## 4. Marrëdhëniet
Çdo rekord i entitetit STATION përfaqëson një stacion të vetëm dhe përmban të dhënat e tij.

Në versionin aktual të projektit përdoret një entitet kryesor.

## 5. Struktura vizuale

```text
+---------------------------+
|         STATION           |
+---------------------------+
| PK  id                    |
|     city                  |
|     lat                   |
|     lng                   |
|     aqi                   |
|     pm25                  |
|     pm10                  |
|     no2                   |
+---------------------------+
```

## 6. Përfundimi
Struktura ERD ndihmon në organizimin dhe menaxhimin e të dhënave të stacioneve në AIRWATCH KOSOVA.
