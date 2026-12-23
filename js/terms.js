// 화면과 Excel에 보일 기술 용어. 계산과 저장은 한글 원래 이름으로 하고, 보여 줄 때만 en()으로 바꾼다.
// 새 용어는 "한글|English" 한 줄을 추가한다. 여기에 없는 말은 한글 그대로 나온다.
const D=new Map(`
처음|Home
습공기선도|Psychrometric Chart
전체 도구|All Tools
설계검토|Design Review
기록·메모|Records & Memo
기준값|Design Criteria
습공기·공정|Psychrometrics
부하·환기|Load & Ventilation
공조기·열교환|AHU & Heat Exchange
덕트·송풍기|Duct & Fan
배관·펌프|Piping & Pump
열원·냉동|Heat Source & Refrigeration
스팀·응축수|Steam & Condensate
보온·결로|Insulation & Condensation
실압·클린룸|Room Pressure & Cleanroom
전기 (장비 전원)|Electrical (Power Supply)
단위 환산|Unit Conversion
기타|Others
엔탈피·절대습도|Enthalpy & Humidity Ratio
습도·습구·불쾌지수|RH, Wet Bulb & Discomfort Index
외기·환기 혼합|OA / RA Mixing
포차·VPD|Vapor Pressure Deficit (VPD)
냉난방 부하 (개산)|Cooling / Heating Load Estimate
환기량·환기횟수|Ventilation Rate & ACH
도시별 외기조건|Outdoor Design Conditions
국소배기 후드|Local Exhaust Hood
코일 능력 (입출구 두 점)|Coil Capacity
가습량|Humidification Load
외기냉방 판단|Air-Side Economizer
전열교환기|Energy Recovery Ventilator (ERV)
열교환기·LMTD|Heat Exchanger (LMTD / NTU)
덕트 치수 선정|Duct Sizing
송풍기 정압·동력|Fan Static Pressure & Power
상사법칙 (팬·펌프)|Affinity Laws (Fan / Pump)
배관 관경 선정|Pipe Sizing
펌프 양정·동력|Pump Head & Power
NPSH·공동현상|NPSH & Cavitation
배관 규격·중량|Pipe Schedule & Weight
팽창탱크|Expansion Tank
실외기(EHP) 용량|Outdoor Unit (EHP / VRF) Capacity
냉동사이클·COP|Refrigeration Cycle & COP
냉각탑|Cooling Tower
보일러·방열기|Boiler & Radiator
증기관 관경|Steam Pipe Sizing
응축수 회수관|Condensate Return Sizing
포화증기표|Saturated Steam Table
이슬점·표면 결로|Dew Point & Surface Condensation
보온 두께 (결로 방지)|Insulation Thickness
열관류율·벽체 결로|U-value & Wall Condensation
실압 차풍량·누기|Room Pressurization & Leakage
클린룸 풍량·FFU|Cleanroom Airflow & FFU
능력: RT·kW·kcal/h|Capacity: RT, kW, kcal/h
풍량·유량: CMH·CFM·LPM|Flow: CMH, CFM, LPM
정압: mmAq·Pa|Static Pressure: mmAq, Pa
압력: kgf/cm²·bar·MPa|Pressure: kgf/cm², bar, MPa
온도·열·속도·길이|Temp., Heat, Velocity, Length
부하전류·전동기|Load Current & Motor
차단기·케이블 선정|MCCB & Cable Sizing
차단기별 케이블 간이표|MCCB–Cable Quick Table
전압강하|Voltage Drop
전선 색상 (이전·현행)|Wire Color Code
수전용량 개산|Transformer Capacity Estimate
소비전력량·전기요금|Energy Use & Cost
공기 건구|Air DB
공기 습도 조건|Air Humidity Input
값|Value
고도|Altitude
고도 m|Alt. m
외기 건구|OA DB
외기 습구|OA WB
외기 습도|OA RH
외기 습도 조건|OA Humidity Input
외기 풍량|OA Flow
단위|Unit
환기 건구|RA DB
환기 습도 조건|RA Humidity Input
환기 풍량|RA Flow
잎(표면) 온도차|Leaf (Surface) ΔT
계산|Mode
용도|Space Type
외기 기준|Outdoor Design Basis
지역|City
도시|City
바닥면적|Floor Area
천장고|Ceiling Height
실내 온도|Room DB
실내 습도|Room RH
재실밀도|Occupant Density
활동|Activity Level
조명|Lighting
기기|Equipment
외피 평균 열관류율|Envelope Avg. U-value
외피 면적|Envelope Area
일사·기타|Solar & Others
외기 인당|OA per Person (Rp)
외기 면적당|OA per Area (Ra)
침입외기|Infiltration
취출온도차|Supply Air ΔT
여유율|Safety Factor
방식|Method
환기횟수|Air Change Rate (ACH)
풍량|Airflow
인원|Occupants
인당|Per Person
면적당|Per Area
실내 발열|Internal Heat Gain
허용 실내온도|Allowable Room Temp.
급기(외기) 온도|Supply (OA) Temp.
CO₂ 발생|CO₂ Generation
실내 허용|Indoor Limit
외기 농도|OA Concentration
후드 형식|Hood Type
물질|Contaminant
개구 가로|Opening Width
개구 세로|Opening Height
발생원까지 거리|Distance to Source (X)
발생원과 후드 높이차|Source-to-Hood Height
제어풍속|Capture Velocity
덕트 반송속도|Duct Transport Velocity
입구 건구|Entering DB
입구 습도 조건|Entering Humidity Input
출구 건구|Leaving DB
출구 습도 조건|Leaving Humidity Input
코일 폭|Coil Width
코일 높이|Coil Height
사양 능력|Rated Capacity
외기(가습 대상) 풍량|OA Flow (Humidified)
가습 전 건구|Entering DB
가습 전 습도 조건|Entering Humidity Input
목표 건구|Target DB
목표 습도 조건|Target Humidity Input
가습 효율|Humidification Efficiency
코일 출구 온도|Coil Leaving DB
코일 출구 습도|Coil Leaving RH
급기 풍량|Supply Airflow (SA)
최소 외기비|Min. OA Ratio
고정 건구 상한|Fixed DB High Limit
효율 입력|Efficiency Input
배기 풍량|EA Flow
현열 효율|Sensible Effectiveness
잠열 효율|Latent Effectiveness
전열 효율|Total Effectiveness
모르는 값|Unknown
흐름|Flow Arrangement
고온측 입구|Hot Side Inlet
고온측 출구|Hot Side Outlet
고온측 유량|Hot Side Flow
저온측 입구|Cold Side Inlet
저온측 출구|Cold Side Outlet
저온측 유량|Cold Side Flow
고온측 비열|Hot Side cp
저온측 비열|Cold Side cp
구할 값|Solve For
총괄 열전달계수|Overall U-value
전열면적|Heat Transfer Area
오염·여유|Fouling / Margin
계통|System
단위마찰손실|Friction Rate
풍속|Velocity
사각 덕트 조건|Rectangular Duct Basis
덕트 높이|Duct Height
종횡비|Aspect Ratio
가로|Width
세로|Height
재질|Material
공기 온도|Air Temp.
덕트 구간 (최원단 경로)|Duct Sections (Critical Path)
기기·부속 손실|Equipment & Fitting Loss
송풍기 풍량|Fan Airflow
정압 여유율|SP Safety Factor
송풍기 효율|Fan Efficiency
전동기 여유|Motor Margin
목표 기준|Target Basis
현재 회전수|Current Speed
현재 유량|Current Flow
현재 압력·양정|Current Pressure / Head
현재 축동력|Current Shaft Power
목표 값|Target Value
정격 주파수|Rated Frequency
설치 전동기|Installed Motor
입력|Input
부하|Load
온도차|ΔT
유량|Flow Rate
관종|Pipe Material
물 온도|Water Temp.
선정 기준|Sizing Basis
단위마찰 상한|Max. Friction Rate
호칭|Nominal Size
마찰식|Friction Equation
유속계수 C|Hazen-Williams C
배관 구간 (최불리 경로)|Pipe Sections (Critical Path)
기기 손실|Equipment Loss
실양정 (개방회로만)|Static Head (Open Loop)
양정 여유율|Head Safety Factor
펌프 유량|Pump Flow
펌프 효율|Pump Efficiency
흡입 수조|Suction Tank
수조 압력|Tank Pressure
흡입 수위 (펌프보다 높으면 +)|Suction Static Head (+ flooded)
흡입 배관 손실|Suction Pipe Loss
필요 NPSHr|NPSHr
길이|Length
보온 두께|Insulation Thickness
형식|Type
계통 보유수량|System Water Volume
충수 온도|Fill Temp.
최고 온도|Max. Temp.
배관 팽창 보정|Pipe Expansion Correction
봉입 압력 (게이지)|Pre-charge Pressure (g)
최고 압력 (게이지)|Max. Pressure (g)
개방식 여유 배수|Open Tank Factor
부하 입력|Load Input
냉방면적|Cooled Area
원단위|Load Intensity
냉방부하|Cooling Load
1HP당 능력|Capacity per HP
배관 길이 보정|Pipe Length Correction
외기온도 보정|Outdoor Temp. Correction
실내기 합계 능력|Total IDU Capacity
냉매 총량|Refrigerant Charge
가장 작은 실 체적|Smallest Room Volume
냉매|Refrigerant
증발온도|Evaporating Temp.
응축온도|Condensing Temp.
과열도|Superheat
과냉도|Subcooling
압축기 흡입 h₁|Compressor Suction h₁
압축기 토출 h₂|Compressor Discharge h₂
응축기 출구 h₃|Condenser Outlet h₃
압축 효율 (단열)|Isentropic Efficiency
기계·전동기 효율|Mechanical / Motor Efficiency
냉동능력|Refrigeration Capacity
순환수량|Circulating Water Flow
입구 수온|Entering Water Temp. (EWT)
출구 수온|Leaving Water Temp. (LWT)
농축배수|Cycles of Concentration (COC)
비산율|Drift Rate
실제 증발량|Actual Evaporation
증기 압력 (게이지)|Steam Pressure (g)
건도|Dryness Fraction
급수 온도|Feedwater Temp.
연료 소비량|Fuel Consumption
저위발열량|Lower Heating Value (LHV)
난방부하|Heating Load
급탕부하|DHW Load
배관손실|Piping Loss
예열부하|Pick-up Load
실 난방부하|Room Heating Load
열매|Heating Medium
쪽당 방열면적|EDR per Section
증기량|Steam Flow
기준|Basis
유속 상한|Max. Velocity
압력손실 상한|Max. Pressure Drop
배관 상당길이|Equivalent Length
트랩 앞 압력 (게이지)|Trap Inlet Pressure (g)
회수관 압력 (게이지)|Return Line Pressure (g)
응축수량|Condensate Flow
재증발 증기 유속|Flash Steam Velocity
압력 (게이지)|Pressure (g)
온도|Temperature
판정 대상|Check Target
실내 공기 건구|Room DB
실내 공기 습도 조건|Room Humidity Input
표면 온도|Surface Temp.
표면온도|Surface Temp.
도입 외기 건구|OA DB
도입 외기 습도 조건|OA Humidity Input
형상|Geometry
내부 유체 온도|Fluid Temp.
주위 온도|Ambient Temp.
주위 습도|Ambient RH
보온재|Insulation Material
열전도율|Thermal Conductivity (λ)
외피 마감|Jacket Finish
주위 풍속|Ambient Air Velocity
노점 여유|Dew Point Margin
검토 두께|Trial Thickness
벽체 구성 (실내→실외)|Wall Layers (Inside → Outside)
실내 표면 열저항|Inside Film Resistance (Rsi)
실외 표면 열저항|Outside Film Resistance (Rso)
실외 온도|Outdoor Temp.
벽 면적|Wall Area
기준 U값|U-value Criteria
실 구분|Room Class
목표 차압|Target ΔP
차풍량 (급기−환기−배기)|Offset Airflow (SA−RA−EA)
문|Doors
기타 누기면적|Other Leakage Area
차풍량 여유|Offset Margin
실 체적|Room Volume
청정등급 (ISO)|Cleanliness Class (ISO)
FFU 1대 풍량|Airflow per FFU
FFU 1대 면적|Area per FFU
실 현열부하|Room Sensible Load
종류|Category
방향|Direction
전원|Power Supply
전압|Voltage
용량 기준|Rating Basis
용량 (1대)|Rating (per Unit)
대수|Quantity
역률|Power Factor (PF)
효율|Efficiency
기동 방식|Starting Method
부하전류|Load Current (Ib)
차단기 여유|MCCB Margin
편도 길이|One-way Length
포설 방법|Installation Method
주위온도 (지중은 땅속)|Ambient Temp. (Ground if Buried)
같이 까는 회로 수|Grouped Circuits
병렬 가닥 수|Parallel Runs
허용 전압강하|Allowable Voltage Drop
차단기|MCCB
전류|Current
케이블 굵기|Cable Size
수전 방식|Incoming Supply
분전반까지 이미 생긴 강하|Upstream Voltage Drop
전선|Conductor
부하 목록|Load List
종합 역률|Overall Power Factor
부등률|Diversity Factor (부등률)
장래 여유|Future Margin
소비전력|Input Power
평균 부하율|Avg. Load Factor
하루 운전|Hours per Day
한 달 운전|Days per Month
연간 운전|Months per Year
평균 단가|Avg. Unit Price
비교안 소비전력|Alternative Input Power
상대습도|Relative Humidity (RH)
습구온도|Wet Bulb Temp. (WB)
이슬점|Dew Point (DP)
절대습도|Humidity Ratio (W)
엔탈피|Enthalpy (h)
건구온도|Dry Bulb Temp. (DB)
비체적|Specific Volume (v)
밀도|Density
냉방|Cooling
난방|Heating
사무실|Office (사무실)
회의실|Conference Room (회의실)
판매시설|Retail (판매시설)
식당 객석|Dining Area (식당 객석)
교실|Classroom (교실)
공동주택|Residential (공동주택)
전산실|Server Room (전산실)
전기실·기계실|Electrical / Mechanical Room
클린룸 (일반 공정)|Cleanroom (General Process)
클린룸|Cleanroom
앉아서 휴식|Seated, at Rest
앉아서 가벼운 일|Seated, Light Work
보통 사무|Moderate Office Work
식사|Dining
가벼운 작업대 작업|Light Bench Work
중작업|Heavy Work
풍량→횟수|Airflow → ACH
인원·면적|Occupants & Area
발열 제거|Heat Removal
CO₂ 희석|CO₂ Dilution
포위식 (부스)|Enclosing (Booth)
외부식 (자유공간)|Exterior (Free Hanging)
외부식 (플랜지)|Exterior (Flanged)
캐노피|Canopy
가스상|Gas / Vapor
입자상|Particulate
현열·잠열|Sensible / Latent
전열|Total (Enthalpy)
없음 (검산)|None (Verification)
대향류|Counter Flow
병행류|Parallel Flow
면적|Area
U값|U-value
단위마찰|Friction Rate
기존 덕트 점검|Existing Duct Check
급기 SA|SA (급기)
환기 RA|RA (환기)
배기·외기 EA/OA|EA / OA (배기·외기)
높이 고정|Fixed Height
아연도강판|Galvanized Steel
스테인리스·PVC (매끈)|Stainless / PVC (Smooth)
글라스울 덕트|Fiberglass Duct
플렉시블 (펼친 상태)|Flexible (Fully Extended)
회전수|Speed
압력|Pressure
주파수 Hz|Frequency Hz
SPP 배관용 탄소강관|SPP Carbon Steel (KS D 3507)
SPPS Sch40 압력배관용|SPPS Sch.40 (KS D 3562)
STS Sch10S 스테인리스|STS Sch.10S Stainless
동관 L형|Copper Type L
동관 M형|Copper Type M
동관|Copper
강관|Steel
마찰+유속|Friction + Velocity
호칭 직접|Manual Size
대기 개방|Open to Atmosphere
밀폐 (게이지)|Closed (Gauge)
격막식|Diaphragm
공기접촉식|Air Cushion
개방식|Open
무시|Ignore
면적 원단위|Area × Intensity
온도 조건|Temperature Input
엔탈피 직접|Enthalpy Input
2단 압축|Two-stage
R717 (암모니아)|R717 (Ammonia)
증발량·효율|Evaporation & Efficiency
정격출력|Gross Output (정격출력)
방열기|Radiator
온수|Hot Water
증기|Steam
유속|Velocity
압력손실|Pressure Drop
기존 관 점검|Existing Pipe Check
실내 표면|Indoor Surface
외기 도입 (지하주차장 등)|OA Intake (Basement Parking, etc.)
배관|Piping
평면 (덕트·장비)|Flat (Duct / Equipment)
글라스울|Glass Wool
암면|Mineral Wool
고무발포 (NBR·EPDM)|Elastomeric Foam (NBR / EPDM)
폴리에틸렌 폼|Polyethylene Foam
경질 우레탄|Rigid Polyurethane (PUR)
페놀 폼|Phenolic Foam
압출 스티렌|Extruded Polystyrene (XPS)
압출 스티렌 (XPS)|Extruded Polystyrene (XPS)
비드법 (EPS)|Expanded Polystyrene (EPS)
콘크리트|Concrete
시멘트 모르타르|Cement Mortar
벽돌|Brick
석고보드|Gypsum Board
판넬 심재 (우레탄)|Panel Core (PUR)
목재|Wood
ALC 블록|ALC Block
고무·PVC·도장면|Rubber / PVC / Painted
스테인리스|Stainless Steel
알루미늄 (산화)|Aluminum (Oxidized)
알루미늄 (새것)|Aluminum (New)
필요 차풍량|Required Offset Airflow
형성되는 차압|Resulting ΔP
에어락|Airlock
일반 양압|General Positive Pressure
음압|Negative Pressure
HP (실외기 개산)|HP (ODU Estimate)
열관류율|U-value
속도|Velocity
질량|Mass
습도비|Humidity Ratio
SI → 공학·IP|SI → Metric / IP
공학·IP → SI|Metric / IP → SI
3상|3-Phase
단상|1-Phase
전동기 출력|Motor Output
직입|DOL (직입)
인버터·소프트|VFD / Soft Starter
전동기 아님|Non-motor Load
트레이, 다심 (E)|Tray, Multi-core (E)
트레이, 단심 삼각배열 (F)|Tray, Single-core Trefoil (F)
벽면 직접 고정 (C)|Clipped Direct (C)
전선관, 단심 (B1)|Conduit, Single-core (B1)
전선관, 다심 (B2)|Conduit, Multi-core (B2)
지중 관로 (D1)|Buried in Duct (D1)
지중 직매 (D2)|Direct Buried (D2)
저압 수전|LV Supply (저압)
고압 이상 수전|HV Supply (고압 이상)
기타 (동력)|Others (Power)
첫째 상|Phase 1
둘째 상|Phase 2
셋째 상|Phase 3
중성선|Neutral (N)
접지·보호도체|Protective Earth (PE)
고시 별표 7|고시 별표 7 (MOLIT)
수증기 분압|Vapor Pressure (Pv)
포차|Humidity Deficit
결과|Result
불쾌지수|Discomfort Index (DI)
용적 절대습도|Absolute Humidity
포화차 (VPD)|VPD
혼합 건구|Mixed Air DB
외기 질량비|OA Mass Ratio
총 풍량 (혼합 상태)|Total Airflow (Mixed)
포화수증기압|Saturation Pressure (Ps)
필요 냉방능력|Required Cooling Capacity
필요 난방능력|Required Heating Capacity
실외기 개산|ODU Estimate
실외기 (1HP 2,400 kcal/h)|ODU (1 HP = 2,400 kcal/h)
외기량|Outdoor Airflow (OA)
재실인원|Occupants
실부하 현열 / 잠열|Room Load SH / LH
외기부하|OA Load
실부하 원단위|Room Load Intensity
현열비 SHF|Sensible Heat Factor (SHF)
현열비|SHF
인체|People
외피|Envelope
도입외기|Outdoor Air
환기량|Ventilation Rate
냉방 건구|Cooling DB
냉방 습구|Cooling WB
난방 건구|Heating DB
난방 습도|Heating RH
냉방 상대습도|Cooling RH
냉방 절대습도|Cooling Humidity Ratio
냉방 엔탈피|Cooling Enthalpy
난방 상대습도 (별표 7)|Heating RH (별표 7)
난방 절대습도|Heating Humidity Ratio
TAC 2.5 % 냉방 / 난방 건구|TAC 2.5 % Cooling / Heating DB
TAC 1 % 냉방 / 난방 건구|TAC 1 % Cooling / Heating DB
TAC 5 % 냉방 / 난방 건구|TAC 5 % Cooling / Heating DB
고시 별표 7 냉방 / 난방 건구|별표 7 Cooling / Heating DB
값을 넘는 시간 난방 / 냉방|Exceedance Hours Heating / Cooling
필요 배기량|Required Exhaust Airflow
배기덕트|Exhaust Duct
배기량|Exhaust Airflow (EA)
개구면적|Opening Area
개구 평균풍속|Avg. Face Velocity
50 mm 단위 덕트|Duct Size (50 mm step)
냉각 능력|Cooling Capacity
냉각능력|Cooling Capacity
가열 능력|Heating Capacity
현열|Sensible Heat (SH)
잠열|Latent Heat (LH)
면풍속|Face Velocity
장치노점 ADP|Apparatus Dew Point (ADP)
바이패스 팩터|Bypass Factor (BF)
필요 가습량|Required Humidification
선정 용량|Selected Capacity
급수량 (효율 반영)|Water Supply Rate
전극·전열식 전력|Electrode / Resistive Power
절대습도 차|ΔW
외기 예열 부하|OA Preheat Load
절감 냉방부하|Cooling Load Saved
권장 외기비|Recommended OA Ratio
최소 외기 시 코일부하|Coil Load at Min. OA
외기냉방 시 코일부하|Coil Load with Economizer
외기 / 환기 엔탈피|OA / RA Enthalpy
회수 열량|Recovered Heat
급기 온도|Supply Air Temp.
외기부하 절감|OA Load Reduction
급기 상대습도|SA RH
급기 엔탈피|SA Enthalpy
남은 외기부하|Residual OA Load
열교환량|Heat Duty (Q)
고온측 출구 / 유량|Hot Side Outlet / Flow
저온측 출구 / 유량|Cold Side Outlet / Flow
유용도 ε|Effectiveness ε
사각 덕트|Rectangular Duct
원형 상당직경|Equivalent Diameter (De)
사각 단위마찰|Rect. Friction Rate
사각 풍속|Rect. Velocity
동압 (사각)|Velocity Pressure (Rect.)
철판 면적|Sheet Metal Area
송풍기 정압|Fan Static Pressure
전동기|Motor
축동력|Shaft Power (BHP)
덕트 손실|Duct Loss
전동기 실제 여유|Actual Motor Margin
압력·양정|Pressure / Head
회전수 비|Speed Ratio
동력 변화|Power Change
관경|Pipe Size
내경|ID
외경|OD
두께|Thickness
전양정|Total Dynamic Head (TDH)
배관 마찰|Pipe Friction
실양정|Static Head
유효 NPSHa|NPSHa
여유비|NPSHa / NPSHr
수면 압력수두|Surface Pressure Head
증기압 수두|Vapor Pressure Head
여유 수두|Margin Head
관 중량|Pipe Weight
만수 중량|Weight Full of Water
단위 중량|Unit Weight
단위중량|Unit Weight
보유수량|Water Content
관 외표면적|Pipe Surface Area
보온 외표면적|Insulated Surface Area
탱크 용량|Tank Volume
팽창량|Expansion Volume
물 팽창률|Water Expansion Ratio
수용률|Demand Factor (수용률)
필요 용량|Required Capacity
선정 (2HP 단위)|Selected (2 HP step)
보정 후 능력|Corrected Capacity
조합비|Combination Ratio
소비전력 개산|Input Power Estimate
냉매 농도|Refrigerant Concentration
소요동력|Input Power
냉매순환량|Refrigerant Mass Flow
냉동효과|Refrigerating Effect
압축일 (실제)|Compression Work (Actual)
응축열량|Heat Rejection
이론 COP|Theoretical COP
흡입 체적유량|Suction Volume Flow
증발 / 응축 압력|Evap. / Cond. Pressure
압력비|Pressure Ratio
토출온도|Discharge Temp.
고단 순환량|High-stage Mass Flow
저단 순환량|Low-stage Mass Flow
중간압력|Intermediate Pressure
중간온도|Intermediate Temp.
저단 / 고단 압력비|Low / High Pressure Ratio
냉각톤|Cooling Tower Ton (CRT)
보급수량|Make-up Water
레인지|Range
어프로치|Approach
냉각탑 효율|Tower Efficiency
증발량|Evaporation
블로다운|Blowdown
비산량|Drift Loss
보급수 비율|Make-up Ratio
상당증발량|Equivalent Evaporation
보일러 출력|Boiler Output
출력|Output
보일러 마력|Boiler HP (BHP)
증기 엔탈피|Steam Enthalpy
정미출력|Net Output (정미출력)
상용출력|Normal Output (상용출력)
방열기 쪽수|Radiator Sections
상당방열면적|EDR
표준방열량|Standard Heat Emission
총 압력손실|Total Pressure Drop
포화온도|Saturation Temp.
열량|Heat Rate
재증발률|Flash Steam Ratio
재증발 증기|Flash Steam
증기 체적유량|Steam Volume Flow
실제 유속|Actual Velocity
증발잠열|Latent Heat (hfg)
절대압|Absolute Pressure
게이지압|Gauge Pressure
포화수 엔탈피|Sat. Liquid Enthalpy (hf)
포화증기 엔탈피|Sat. Vapor Enthalpy (hg)
포화증기 비체적|Sat. Vapor Volume (vg)
포화수 비체적|Sat. Liquid Volume (vf)
엔트로피 (수 / 증기)|Entropy (sf / sg)
표면 − 이슬점|Surface − DP
표면 위 상대습도|Surface RH
실내 절대습도|Room Humidity Ratio
외기 − 실내 습도차|OA − Room ΔW
최소 보온 두께|Min. Insulation Thickness
적용 두께|Selected Thickness
검토 두께 표면|Surface Temp. at Trial Thickness
주위 이슬점|Ambient Dew Point
필요 표면온도|Required Surface Temp.
침입열량|Heat Gain
외표면 열전달률|Outer Surface Coefficient (h)
열관류율 U|U-value
실내 표면온도|Inside Surface Temp.
전열량|Heat Transfer Rate
총 열저항|Total R-value
실내 이슬점|Room Dew Point
결로 한계 U값|Condensation Limit U-value
설계 차풍량|Design Offset Airflow
누기량|Leakage Airflow
총 누기면적|Total Leakage Area
틈새 풍속|Gap Velocity
차풍량 환기횟수|Offset ACH
형성 차압|Resulting ΔP
필요 풍량|Required Airflow
천장 점유율|Ceiling Coverage
청정 기준 풍량|Airflow for Cleanliness
현열 기준 풍량|Airflow for Sensible Load
지배 조건|Governing Condition
1/100 회복시간|100:1 Recovery Time
평균 하강풍속|Avg. Downflow Velocity
합계 전류|Total Current
1대 전류|Current per Unit
피상전력|Apparent Power
소비전력 (1대)|Input Power (per Unit)
소비전력 합계|Total Input Power
무효전력|Reactive Power
기동전류 어림 (1대)|Est. Starting Current (per Unit)
케이블|Cable
보정 허용전류|Derated Ampacity (Iz)
온도 보정|Temp. Correction
회로 수 보정|Grouping Factor
보호도체 (접지선) 최소, 가닥마다|Min. PE Conductor (per Run)
이 굵기의 최대 길이|Max. Length at This Size
간이표 케이블|Quick Table Cable
이 조건 허용전류|Ampacity at This Condition
이 조건에서 필요한 굵기|Required Size at This Condition
차단기별 간이표 값|Quick Table Value
합계 강하율|Total Voltage Drop
부하 쪽 전압|Voltage at Load
허용 강하율|Allowable Voltage Drop
허용값을 지키는 최소 굵기|Min. Size within Limit
이 굵기의 최대 길이 (100 m 완화 제외)|Max. Length (without 100 m Relief)
현행 L1|L1 (KEC 현행)
현행 L2|L2 (KEC 현행)
현행 L3|L3 (KEC 현행)
현행 N|N (KEC 현행)
현행 PE|PE (KEC 현행)
이전 A|A (이전)
이전 B|B (이전)
이전 C|C (이전)
이전 N|N (이전)
이전 G|G (이전)
변압기|Transformer
설비용량 합계|Total Connected Load
최대수요전력|Maximum Demand
종합 수용률|Overall Demand Factor
3상 380 V 전류|Current at 3φ 380 V
변압기 부하율|Transformer Loading
월 전력량|Monthly Energy
월 요금|Monthly Cost
연 요금|Annual Cost
연 전력량|Annual Energy
비교안 연 전력량|Alternative Annual Energy
비교안 연 절감액|Alternative Annual Saving
절감률|Saving Ratio
제어 방식|Control Type
운전|Operation
코일부하|Coil Load
높이|Height
세로 mm (원형은 0)|Height mm (0 = Round)
국부 ΣK|Fitting ΣK
이름|Name
손실|Loss
구간|Section
마찰|Friction
국부|Fitting
동력|Power
직관|Straight Length
엘보 90°|Elbow 90°
티 직류|Tee (Run)
티 분기|Tee (Branch)
게이트·버터플라이|Gate / Butterfly
체크밸브|Check Valve
기타 상당장|Other Eq. Length
상당장|Eq. Length
물 L/m|Water L/m
1HP당|per HP
필요 HP|Required HP
선정 HP|Selected HP
표면|Surface
침입열|Heat Gain
재료|Material
λ 직접 (0=표값)|λ Override (0 = Table)
층|Layer
바깥면|Outer Face
폭|Width
틈새|Gap
개수|Qty
차압|ΔP
여유 포함|With Margin
굵기|Size
간이표|Table
허용전류|Ampacity
판정|Status
필요 굵기|Required
강하|Drop
강하율|Drop
이전 기호|Old Symbol
이전 색상|Old Color
현행 기호|KEC Symbol
현행 색상|KEC Color
장비|Equipment
설비용량|Connected Load
수요|Demand
고정 건구|Fixed DB
외기냉방|Economizer
건구 비교|DB Comparison
엔탈피 비교|Enthalpy Comparison
초과|Over
선정|Selected
가능|OK
결로|Condensation
청정도|Cleanliness
전류 부족|Ampacity NG
강하 초과|Drop NG
표에 없음|N/A
부족|NG
갈색|Brown (갈색)
흑색|Black (흑색)
적색|Red (적색)
청색|Blue (청색)
회색|Gray (회색)
녹색|Green (녹색)
백색 또는 회색|White / Gray (백·회색)
녹색-노란색|Green-Yellow (녹황색)
표면 − 공기|Surface − Air
바닥면적당|per Floor Area
선택|Optional
제조사 값|Manufacturer Data
이 회로 포함|incl. This Circuit
열원|Heat Source
공통|General
실압|Room Pressure
덕트|Duct
환기|Ventilation
실외기 1HP당 냉방능력 (개산)|ODU Cooling Capacity per HP (개산)
실외기 1HP당 난방능력 (개산)|ODU Heating Capacity per HP (개산)
실외기 1HP당 소비전력 (개산)|ODU Input Power per HP (개산)
표준공기 밀도|Standard Air Density
공기 정압비열|Air Specific Heat (cp)
틈새 유량계수 Cd|Leakage Discharge Coefficient Cd
아연도강판 덕트 조도|Galvanized Duct Roughness
강관 조도|Steel Pipe Roughness
급기(SA) 단위마찰손실|SA Friction Rate
환기(RA) 단위마찰손실|RA Friction Rate
배기·외기(EA·OA) 단위마찰손실|EA / OA Friction Rate
저속덕트 풍속|Low-velocity Duct Velocity
저속덕트 정압|Low-velocity Duct Static Pressure
사각덕트 종횡비|Rect. Duct Aspect Ratio
외기 루버 전면풍속|OA Louver Face Velocity
배기 루버 전면풍속|EA Louver Face Velocity
댐퍼 면풍속|Damper Face Velocity
플렉시블 덕트 길이|Flexible Duct Length
팬 흡입측 직관장 (구경 배수)|Fan Inlet Straight Length (× Dia.)
팬 토출측 직관장 (장변 배수)|Fan Outlet Straight Length (× Long Side)
물배관 단위마찰손실|Water Pipe Friction Rate
물배관 유속 (50A 이하)|Water Velocity (≤ 50A)
물배관 유속 (50A 초과)|Water Velocity (> 50A)
냉수 공급·환수 온도차|CHW Supply / Return ΔT
펌프 양정 여유율|Pump Head Safety Factor
실 냉방부하 원단위|Room Cooling Load Intensity
재실자 현열 (사무)|Occupant Sensible Heat (Office)
재실자 잠열 (사무)|Occupant Latent Heat (Office)
외기량 인당 (사무실)|OA per Person (Office)
외기량 면적당 (사무실)|OA per Area (Office)
설계풍량 / 필요풍량|Design / Required Airflow
설계외기 / 필요외기|Design / Required OA
선정용량 / 필요용량|Selected / Required Capacity
장비 여유율|Equipment Safety Factor
냉각코일 면풍속|Cooling Coil Face Velocity
필터 면풍속|Filter Face Velocity
전동기 여유율 (축동력 대비)|Motor Margin (vs. BHP)
코일 사양 / 검산 편차|Coil Rated / Verified Deviation
사양 능력 편차|Rated Capacity Deviation
실내기 / 실외기 조합비|IDU / ODU Combination Ratio
보정 후 능력 / 계통 최대부하|Corrected Capacity / Peak Load
냉매 농도 한계 (R-410A)|Refrigerant Concentration Limit (R-410A)
클린룸 문 차압|Cleanroom Door ΔP
에어락 문당 차압|Airlock ΔP per Door
실간 차압 상한|Max. Room-to-Room ΔP
일반 양압실 차압|General Positive Room ΔP
설계 차풍량 / 누기량|Design Offset / Leakage
설계 / 필요 환기량|Design / Required Ventilation
포위식 후드 제어풍속 (가스상)|Enclosing Hood Capture Velocity (Gas)
포위식 후드 제어풍속 (입자상)|Enclosing Hood Capture Velocity (Particulate)
최대 풍속|Max. Velocity
정압|Static Pressure
50A 이하 최대 유속|Max. Velocity (≤ 50A)
50A 초과 최대 유속|Max. Velocity (> 50A)
항목|Item
값·하한|Value / Min.
하한|Min.
상한|Max.
성격|Class
메모|Memo
분류|Category
상수|Constant
참고|Reference
부하·장비용량|Load & Equipment Capacity
환기·배기|Ventilation & Exhaust
실별 부하와 풍량|Room Load & Airflow
계통별 장비용량|System Equipment Capacity
덕트 구간|Duct Sections
배관 구간|Pipe Sections
펌프 양정|Pump Head
실외기 계통|ODU Systems
실별 차압과 차풍량|Room ΔP & Offset Airflow
송풍기|Fan
펌프|Pump
냉각코일|Cooling Coil
실별 환기|Room Ventilation
실명|Room
층고|Height
실온 냉방|Room DB (Clg)
습도 냉방|Room RH (Clg)
실온 난방|Room DB (Htg)
습도 난방|Room RH (Htg)
취출온도|SA Temp.
요구 환기|Required ACH
외기 도서|OA (Drawing)
급기 도서|SA (Drawing)
필요풍량|Required SA
풍량비|SA Ratio
필요외기|Required OA
외기비|OA Ratio
외기조건 지역|Outdoor Design City
장비 풍량|Equip. Airflow
장비 냉방|Equip. Cooling
장비 난방|Equip. Heating
외기 냉방|OA Cooling Load
외기 난방|OA Heating Load
필요 냉방|Required Cooling
필요 난방|Required Heating
실외기 환산|ODU Equivalent
냉방 2,400 기준|Cooling @ 2,400
냉방비|Cooling Ratio
난방비|Heating Ratio
가로 / 지름|Width / Dia.
세로 (원형 빈칸)|Height (Blank = Round)
국부손실|Fitting Loss
최원단|Critical Path
구간손실|Section Loss
펌프 계통|Pump System
유량 직접|Flow (Manual)
직관손실|Straight Pipe Loss
국부손실 비율|Fitting Loss Ratio
제어밸브|Control Valve
실양정 (개방)|Static Head (Open)
설계양정|Design Head
계산양정|Calculated Head
모델|Model
정격 냉방|Rated Cooling
실내기 합계|IDU Total
상당길이|Eq. Length
허용길이|Allowable Length
고저차|Height Difference
허용고저차|Allowable Height Diff.
길이 보정|Length Correction
외기온 보정|OA Temp. Correction
최대부하|Peak Load
냉매량|Refrigerant Charge
최소 실체적|Min. Room Volume
농도 한계 직접|Conc. Limit (Manual)
보정 능력|Corrected Capacity
능력/부하|Capacity / Load
냉매농도|Refrigerant Conc.
구분|Type
인접실|Adjacent Room
목표차압|Target ΔP
문 폭|Door Width
문 높이|Door Height
문틈|Door Gap
문 수|Doors
누기면적|Leakage Area
차풍량/누기|Offset / Leakage
양정|Head
입구 엔탈피|Entering Enthalpy
출구 엔탈피|Leaving Enthalpy
사양능력|Rated Capacity
검산능력|Verified Capacity
편차|Deviation
인당 필요|Required per Person
후드 개구|Hood Opening
후드 물질|Contaminant
설계 급기|Design SA
설계 배기|Design EA
필요환기|Required Ventilation
설계/필요|Design / Required
급−배|SA − EA
후드|Hood
설계조건|Design Conditions
내부발열|Internal Gain
외기|OA
설계법|Method
치수|Sizing
루버|Louver
댐퍼|Damper
팬 접속|Fan Connection
취출구|Diffuser
누설·보온|Leakage & Insulation
냉각수|Condenser Water
용량|Capacity
실외기|ODU
실내기|IDU
냉매배관|Refrigerant Piping
제어|Control
전기|Electrical
계획|Planning
팬|Fan
코일|Coil
필터|Filter
국소배기|Local Exhaust
균형|Balance
배치|Layout
에너지|Energy
방재|Fire & Smoke
외기 설계조건과 위험률|Outdoor Design Conditions & TAC
실내 온습도와 습도 관리 방식|Room T/RH & Humidity Control
운전시간, 용도, 재실인원 근거|Operating Hours, Use & Occupancy Basis
벽·지붕·유리 열관류율|Wall / Roof / Glazing U-value
일사와 침입외기|Solar Gain & Infiltration
조명·기기·공정 발열 근거|Lighting / Equipment / Process Heat Basis
실 냉방 원단위 최대|Max. Room Cooling Load Intensity
현열비 최소|Min. SHF
설계/필요 풍량 최소|Min. Design / Required Airflow
설계/필요 풍량 최대|Max. Design / Required Airflow
설계/필요 외기 최소|Min. Design / Required OA
풍량비 최소|Min. SA Ratio
냉방능력비 최소|Min. Cooling Capacity Ratio
난방능력비 최소|Min. Heating Capacity Ratio
여유율 중복 적용|Duplicated Safety Factor
재열과 가습|Reheat & Humidification
도어 개폐·틈새 수분|Moisture via Doors & Gaps
설계법과 단위마찰 기준 명기|Sizing Method & Friction Rate Stated
SA 최대 단위마찰|Max. SA Friction Rate
RA 최대 단위마찰|Max. RA Friction Rate
EA·OA 최대 단위마찰|Max. EA / OA Friction Rate
최대 종횡비|Max. Aspect Ratio
최원단 경로 덕트손실|Critical Path Duct Loss
팬 정압 산정 근거|Fan Static Pressure Basis
다익댐퍼 적용|Multi-blade Damper Applied
플렉시블 덕트 최대 길이|Max. Flexible Duct Length
흡입측 직관장 배수|Fan Inlet Straight Length
토출측 직관장 배수|Fan Outlet Straight Length
취출구 선정|Diffuser Selection
누설등급과 보온 두께|Leakage Class & Insulation
유량 산정 근거|Flow Rate Basis
공급·환수 온도차 최소|Min. Supply / Return ΔT
최대 단위마찰 (50A 초과)|Max. Friction Rate (> 50A)
최대 유속 (50A 이하)|Max. Velocity (≤ 50A)
최대 유속 (50A 초과)|Max. Velocity (> 50A)
양정 여유율 최소|Min. Head Margin
양정 여유율 최대|Max. Head Margin
대수제어와 예비기|Staging Control & Standby Pump
밸런싱|Balancing
팽창탱크·에어벤트·드레인|Expansion Tank / Air Vent / Drain
보온과 결로|Insulation & Condensation
재질과 압력등급|Material & Pressure Class
수처리와 블로다운|Water Treatment & Blowdown
조합비 최대|Max. Combination Ratio
보정 능력/최대부하 최소|Min. Corrected Capacity / Peak Load
길이와 고저차|Piping Length & Height Difference
냉매 농도 최대|Max. Refrigerant Concentration
설치공간과 통풍|Installation Space & Airflow
저온 난방능력|Low-ambient Heating Capacity
형식과 위치|Type & Location
드레인|Condensate Drain
분기관·관경·보온|Branch / Size / Insulation
연동|Interlock
전원과 차단기|Power Supply & MCCB
차압 계획도|Room Pressure Diagram
클린룸 최소|Min. Cleanroom ΔP
에어락 최소|Min. Airlock ΔP
실간 최대|Max. Room-to-Room ΔP
차풍량/누기량 최소|Min. Offset / Leakage
누기면적 근거|Leakage Area Basis
외기량 정합|OA Balance Consistency
문 개방 대책|Door Opening Measures
차압 제어 방식|ΔP Control Method
차압계와 경보|ΔP Gauge & Alarm
전동기 여유 최소|Min. Motor Margin
전동기 여유 최대|Max. Motor Margin
면풍속 최대|Max. Face Velocity
사양/검산 편차 최소|Min. Rated / Verified Deviation
반입과 유지보수 공간|Access & Maintenance Space
소음·진동|Noise & Vibration
전원과 인버터|Power Supply & VFD
필요환기량 근거|Ventilation Requirement Basis
설계/필요 최소|Min. Design / Required
제어풍속 미달 건수|Hoods below Capture Velocity
후드 형식과 덕트 재질|Hood Type & Duct Material
배기 보충 외기|Make-up Air
배기구와 외기구 이격|EA / OA Opening Separation
화장실·주방·약품실|Toilet / Kitchen / Chemical Room
전열교환기 적용|ERV Application
주차장 환기와 제연|Parking Ventilation & Smoke Control
프로젝트명|Project
프로젝트|Project
검토 대상 (도서·계통)|Scope (Drawing / System)
설계사|Designer
검토자|Reviewer
단계|Stage
검토일|Review Date
기본설계|Basic Design (기본설계)
실시설계|Detailed Design (실시설계)
시공도서|Construction Docs (시공도서)
장비승인|Equipment Submittal (장비승인)
준공·TAB|Completion / TAB (준공)
적합|OK
확인|CHECK
부적합|NG
미검토|OPEN
해당없음|N/A
설계 검토의견서|Design Review Report
검토의견서|Review Report
개요·의견서|Summary & Comments
검토의견|Review Comments
점검표|Checklist
판정 요약|Status Summary
건수|Count
번호|No.
모듈|Module
검토값과 의견|Reviewed Value & Comment
설계사 회신|Designer Reply
검토값|Reviewed Value
의견|Comment
외기조건 근거|Outdoor Design Basis
검토 모듈|Review Modules
실·계통|Room / System
작성일|Date
작성 / 검토|Prepared / Checked
입력 조건|Design Input
계산 결과|Results
내용|Description
계산 과정|Calculation
근거|Reference
비교표|Comparison Table
계산서|Calculation Sheet
부하 구성|Load Breakdown
실무 확인사항|Engineering Notes
함께 쓰는 도구|Related Tools
점|Point
건구|DB
습구|WB
공정|Process
수분|Moisture
표준|Standard
고온|High Temp.
저습 (드라이룸)|Low Humidity (Dry Room)
점에 맞춤|Auto Fit
여름 냉방|Summer Cooling
겨울 난방·가습|Winter Heating & Humidification
전외기 제습·재열|100 % OA Dehumidification & Reheat
빈 선도|Blank Chart
습도 조건|Humidity Input
표면 온도 (결로 검사)|Surface Temp. (Condensation Check)
도시 외기점 넣기|Outdoor Design Point
공정과 열량|Process & Heat Rate
두 공기 혼합|Adiabatic Mixing
공기 1|Air 1
공기 2|Air 2
공기 1 비율|Air 1 Ratio
현열비 선|SHF Line
선택한 점의 SHF|SHF at Selected Point
풀이 과정|Calculation Steps
냉각|Cooling
가열|Heating
현열 / 잠열|SH / LH
제습량|Dehumidification
필요 능력|Required Capacity
실 현열 qs|Room Sensible qs
필요 정격|Required Rating
정격|Rating
쪽수|Sections
회복시간|Recovery Time
인|persons
인/m²|persons/m²
회/h|ACH
L/s·인|L/s·person
배|×
대|EA
`.trim().split('\n').map(l=>{const i=l.lastIndexOf('|');return[l.slice(0,i),l.slice(i+1)]}));
export const terms=D;
// 선도에 찍히는 점 이름의 기본값
const PT={'외기':'OA','실내':'Room','환기':'RA','혼합':'MA','급기':'SA','가열':'Heated','재열':'Reheat','코일출구':'Coil Out','코일 출구':'Coil Out','공기':'Air','입구':'Entering','출구':'Leaving','여름 외기':'Summer OA','겨울 외기':'Winter OA','배기':'EA','가습 전':'Entering','목표':'Target'};
export const ptn=s=>PT[s]||s;
const RX=[[/^원형 (\d+)φ 풍속$/,'Round $1φ Velocity'],[/^원형 (\d+)φ 단위마찰$/,'Round $1φ Friction Rate'],[/^(.+) 이상$/,'≥ $1'],[/^공정별 열량.*$/,'Process Heat Rate (+ Heating / Humidification, − Cooling / Dehumidification)'],[/^상태점 \(고도 (.+)\)$/,'State Points (Altitude $1)'],[/^계산 과정 \((.+)\)$/,'Calculation ($1)'],[/^설계검토 기준값$/,'Design Review Criteria']];
// 용어 하나를 바꾼다. "냉방 건구 ℃"처럼 단위가 붙었거나 "덕트 치수 선정 계산서"처럼 뒤에 말이 붙은 것도 처리한다
export function en(s){if(typeof s!=='string'||!/[가-힣]/.test(s))return s;const d=D.get(s);if(d)return d;
 let m=s.match(/^(.+?) (℃|%|mm|m|Pa|kPa|m\/s|CMH|LPM|A|V|kW|kcal\/h|kg\/h|g\/kg|kJ\/kg|m³\/kg|\d[\d.]*)$/);if(m&&D.has(m[1]))return D.get(m[1]).replace(/ \([^)가-힣]*\)$/,'')+' '+m[2];
 m=s.match(/^(.+) 계산서$/);if(m)return en(m[1])+' Calculation Sheet';for(const[r,t]of RX)if(r.test(s))return s.replace(r,t);return s}
// 계산식 줄: 첫 등호 앞의 이름과, 식 안에 섞인 낱말을 바꾼다 (긴 말부터)
const ST=[['혼합점 h(최소 외기)','h mix (Min. OA)'],['h(외기냉방)','h (Economizer)'],['h혼합','h_mix'],['h출구','h_lvg'],['h급','h_SA'],['t급','t_SA'],['외기 G₁','OA G₁'],['환기 G₂','RA G₂'],['실 잠열','Room Latent'],['실부하','Room Load'],['외기부하','OA Load'],['Ps(표면)','Ps(surface)'],['P = 후드 둘레','P = hood perimeter'],['상당직경','De'],['엘보 30, 티 직류 20, 티 분기 60, 밸브 8, 체크 100','Elbow 30, Tee Run 20, Tee Branch 60, Valve 8, Check 100'],['절대압','abs'],['보정계수','Correction'],['표준방열량','Std. Emission'],['인 온도',''],['필요 표면온도','Required Surface Temp.'],['이슬점','DP'],['복사와 자연대류를 반복 계산','iterated for radiation & natural convection'],['완전혼합 가정','perfect mixing'],['차단기 In','MCCB In'],['대수','Qty'],['수용률','DF'],['부등률','Diversity'],['난방','Heating'],['급탕','DHW'],['출력','Output'],['효율','Eff.'],['부하','Load'],['여유','Margin'],['틈새','gap'],['기기','Equip.'],['기타','others'],['회/h','ACH'],[' 분 ',' min ']];
export const enS=s=>{const i=s.indexOf(' = ');if(i>0&&D.has(s.slice(0,i)))s=D.get(s.slice(0,i))+s.slice(i);if(/[가-힣]/.test(s))for(const[a,b]of ST)s=s.replaceAll(a,b);return s};
