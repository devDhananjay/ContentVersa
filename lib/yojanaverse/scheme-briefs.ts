export type SchemeQuestion = { question: string; answer: string; source?: { href: string; label: string } };

export type SchemeBrief = {
  overview: string;
  beforeYouStart: string;
  faq: SchemeQuestion;
  exclusions?: string[];
  applyUrl?: string;
  assistedApplyUrl?: string;
  statusUrl?: string;
};

export const SCHEME_BRIEFS = {
  "cm-kamal-yojana": {
    overview: "CM Kamal Yojana (मुख्यमंत्री कर्मशील आत्मनिर्भर महिला लाभ योजना) is a Uttar Pradesh government programme that helps eligible women start self-employment or a small business.",
    beforeYouStart: "Keep the mobile number registered with your Aadhaar ready for OTP verification. Compare your Aadhaar and voter details and confirm with your bank that your own account can receive direct benefit transfers (DBT).",
    exclusions: [
      "The applicant or her husband pays income tax.",
      "The applicant or a family member works for a central or state government, a government undertaking or a local body.",
      "The applicant works in a government department on a contract, outsourced or honorarium basis.",
      "The applicant or her husband holds an elected post, except a gram panchayat member seat.",
      "Another woman in the applicant's family has already applied under the scheme.",
    ],
    applyUrl: "https://cmkamal.up.gov.in/Apply/Aavedan.aspx",
    assistedApplyUrl: "https://cmkamal.up.gov.in/Apply/Aavedan.aspx?mode=anya",
    statusUrl: "https://cmkamal.up.gov.in/Status.aspx",
    faq: {
      question: "When are the two ₹10,000 payments made?",
      answer: "The first payment follows eligibility checks and district approval. The second follows confirmation of training for your chosen business. Verified prior training can also qualify under the scheme rules.",
    },
  },
  "kanya-sumangala-yojana": {
    overview: "Uttar Pradesh supports eligible girls at six stages from birth through entry into higher education. Each stage has its own eligibility and proof requirements.",
    beforeYouStart: "Identify the stage you're applying for, then check the citizen portal for the qualifying dates and the proof it accepts.",
    faq: {
      question: "Is ₹25,000 paid in one instalment?",
      answer: "The amount is the total across all six stages. Each stage is assessed separately and pays its own amount if approved.",
    },
  },
  "ladli-behna-yojana": {
    overview: "Madhya Pradesh pays monthly assistance to eligible women through an individual bank account. The scheme uses Samagra records for registration and identity checks.",
    beforeYouStart: "Check your Samagra eKYC and confirm with your bank that your own account can receive DBT. Ask the ward office or gram panchayat about the current enrolment round.",
    faq: {
      question: "How do I check my application status?",
      answer: "Use the application status option on the official portal. Keep your application number or Samagra member ID handy.",
    },
  },
  "majhi-ladki-bahin-yojana": {
    overview: "Maharashtra's Majhi Ladki Bahin scheme provides direct financial assistance to eligible women. The state checks residence, family income and other household criteria before approval.",
    beforeYouStart: "Check the approved residence and income proofs and verify that your personal bank account is linked to Aadhaar.",
    faq: {
      question: "Where can I check eKYC and registration instructions?",
      answer: "Use Maharashtra's official Ladki Bahin portal or contact the local Women and Child Development office for current instructions.",
    },
  },
  "subhadra-yojana": {
    overview: "SUBHADRA is Odisha's direct financial assistance programme for eligible women. The state uses the date of birth on Aadhaar for its age check.",
    beforeYouStart: "Check your Aadhaar details and confirm that your personal bank account is Aadhaar-seeded and enabled for DBT.",
    faq: {
      question: "Can I apply without an NFSA or SFSS ration card?",
      answer: "Yes, the scheme allows applicants without those cards if their annual family income is at most ₹2.5 lakh and they meet the other rules.",
    },
  },
  "annapurna-yojana-west-bengal": {
    overview: "West Bengal's Annapurna Yojana provides monthly support to eligible women. The state has also migrated beneficiaries from Lakshmir Bhandar and runs verification for migrated records.",
    beforeYouStart: "If you previously received Lakshmir Bhandar, check your status and any verification requirements before filing a new application.",
    faq: {
      question: "How do I check my Annapurna application?",
      answer: "Use the citizen section of the official Family Level Data Collection portal with the mobile number used for your application.",
    },
  },
  "pm-surya-ghar": {
    overview: "PM Surya Ghar helps residential electricity consumers install rooftop solar. The national portal connects applicants with their local DISCOM and registered vendors.",
    beforeYouStart: "Find your electricity consumer number and compare quotations from registered vendors. Check your DISCOM's requirements before signing an installation contract.",
    faq: {
      question: "How much could rooftop solar reduce my electricity bill?",
      answer: "Savings depend on how much electricity the system generates, the household's consumption and the local grid and billing rules.",
    },
  },
  "pm-kisan": {
    overview: "PM-KISAN is income support for eligible landholding farmer families. It is separate from crop insurance and retirement pensions. Use the farmer services on the official portal to register or to check an existing registration before filing a duplicate.",
    beforeYouStart: "Compare your name across Aadhaar, bank and land records. If a payment is pending, check the beneficiary status first so you can identify which record needs attention.",
    faq: {
      question: "What should I check if an instalment is missing?",
      answer: "Use Know Your Status on the portal. Check eKYC, land verification and the bank details shown there, then contact the responsible office for the specific issue.",
    },
  },
  "pmfby": {
    overview: "PMFBY covers specified crop losses under a seasonal insurance policy. The crop, village or area, season and notified risks matter because they determine what the policy covers.",
    beforeYouStart: "Read the current state notification before paying. Save the enrolment receipt and policy number, and check that the insured crop and area match your actual sowing.",
    faq: {
      question: "What should I do after crop damage?",
      answer: "For losses that need individual reporting, use the insurer or official reporting channel promptly and follow the deadline in the policy. Keep the report reference.",
    },
  },
  "ssy": {
    overview: "Sukanya Samriddhi is a long-term small-savings account in a girl child's name. A parent or guardian opens it and manages contributions under the scheme's rules.",
    beforeYouStart: "Before opening the account, ask about the deposit schedule, current interest rate and withdrawal rules. Bring the child's birth certificate and make sure her name and birth date match across records.",
    faq: {
      question: "Can the money be withdrawn for education?",
      answer: "Limited withdrawals can be available under the scheme rules. Ask the account office which education documents it needs and when the withdrawal can be made.",
    },
  },
  "nsp-scholarship": {
    overview: "The National Scholarship Portal lists multiple scholarships. Each listing has its own eligibility rules, application dates, verification process and award conditions.",
    beforeYouStart: "Choose the correct academic year and check whether to apply as a fresh or renewal applicant. Confirm the institute name and contact its scholarship office if your application needs institutional verification.",
    faq: {
      question: "Does One-Time Registration submit my scholarship application?",
      answer: "One-Time Registration creates your reference on NSP. You still need to complete and submit the relevant scholarship form and check its verification status.",
    },
  },
  "apy": {
    overview: "Atal Pension Yojana is a contribution-based pension linked to a bank or post-office account. The contribution depends on the subscriber's age at enrolment and the pension tier selected.",
    beforeYouStart: "Ask the account provider for the contribution schedule before choosing a tier. Keep the linked account funded on debit dates and review the nominee details captured in your application.",
    faq: {
      question: "Can I join if I pay income tax?",
      answer: "The rules for new enrolment exclude people who are or have been income-tax payers as defined in the notification. Ask the provider to check how the rule applies to you.",
    },
  },
  "scss": {
    overview: "SCSS is a government small-savings deposit for eligible senior citizens and qualifying retirees. It can be useful for people who want regular interest payments from a lump-sum deposit.",
    beforeYouStart: "Verify the applicable rate, deposit limit and early-closure terms with the account office. Retirees relying on an age exception should also check the filing window and required proof.",
    faq: {
      question: "Is SCSS an old-age pension?",
      answer: "SCSS pays interest on money you deposit. A social pension such as IGNOAPS has a separate eligibility and application process.",
    },
  },
  "pmay": {
    overview: "PMAY has separate urban and rural programmes. The first step is identifying which authority covers the address where housing assistance is needed. Urban assistance and rural beneficiary selection have different rules.",
    beforeYouStart: "For a city or town, confirm the applicable urban route with the local body. For a village, ask the gram panchayat about the rural beneficiary list and survey process.",
    faq: {
      question: "Does submitting a form guarantee housing assistance?",
      answer: "The responsible authority verifies the household, the housing situation and other programme requirements before approval. Keep the application reference or survey details.",
    },
  },
  "pmjay": {
    overview: "PM-JAY helps eligible people access covered hospital treatment through empanelled facilities. Check both your beneficiary status and whether the hospital provides the package needed for the planned admission.",
    beforeYouStart: "Use the beneficiary portal for your card and check the hospital's empanelment. Before admission, speak with the hospital's Ayushman help desk about the proposed treatment and documents.",
    faq: {
      question: "Is an ABHA number the same as an Ayushman Card?",
      answer: "An ABHA number supports digital health records. PM-JAY eligibility and the Ayushman Card are checked separately for treatment cover.",
    },
  },
  "pm-vishwakarma": {
    overview: "PM Vishwakarma supports artisans and craftspeople in specified traditional trades with recognition, skills support and access to other scheme benefits. The type of work you do determines which trade should be listed.",
    beforeYouStart: "Check the official list of trades before visiting a Common Service Centre. Use your actual trade and business details, and take the registration reference when it is issued.",
    faq: {
      question: "Does registration approve a loan automatically?",
      answer: "Credit has its own requirements and assessment. Check which verification or training stage applies before approaching the lender.",
    },
  },
  "mudra": {
    overview: "MUDRA supports eligible microenterprises through lenders that assess the purpose and repayment capacity of the business. The loan category depends on the borrowing requirement and applicable eligibility rules.",
    beforeYouStart: "Prepare a clear estimate of the funds needed for equipment or working capital. Ask the lender to explain the interest, fees, repayment schedule and category in writing before accepting an offer.",
    faq: {
      question: "Do I receive the funds directly from MUDRA?",
      answer: "Approach a participating lender or an official application channel. The lender assesses the application and handles the loan.",
    },
  },
  "skill-india": {
    overview: "Skill India Digital Hub helps learners discover courses and skills programmes. Training format, admission rules, assessment and certification depend on the course and training provider.",
    beforeYouStart: "Open the course listing and check location, language, schedule and any assessment or attendance requirements before enrolling.",
    faq: {
      question: "Does every listing come with a certificate or job placement?",
      answer: "Check the individual listing. A completion certificate, a separate assessment and placement support are different things and may have different conditions.",
    },
  },
  "eshram": {
    overview: "The e-Shram portal registers eligible unorganised workers and gives them a Universal Account Number. Keeping the record current helps the portal match a worker to relevant services.",
    beforeYouStart: "Use the official registration route or a Common Service Centre. Review the occupation, address and mobile number in your record and update them when needed.",
    faq: {
      question: "Does an e-Shram card automatically start a cash payment?",
      answer: "Registration creates a worker record. Any linked scheme still has its own eligibility and enrolment rules.",
    },
  },
  "pm-svanidhi": {
    overview: "PM SVANidhi is a working-capital programme for eligible street vendors. The revised scheme expanded access in phases and raised the first two loan limits. Local vending records are important when starting an application.",
    beforeYouStart: "Ask the urban local body about your vendor record and the Letter of Recommendation route if you lack a vending certificate. Save the application number to track lender and local-body processing.",
    faq: {
      question: "Can I apply for a later tranche immediately?",
      answer: "Later tranches depend on repayment and the programme's lending conditions. Check the status of the earlier loan before requesting the next one.",
    },
  },
  "standup-india": {
    overview: "Stand-Up India supports new enterprises led by eligible women and Scheduled Caste or Scheduled Tribe entrepreneurs. In November 2026, the Union Cabinet approved continuation through 31 March 2031.",
    beforeYouStart: "Check with a participating bank about current applications. Have a project cost estimate and proposed contribution ready so the bank can assess the financing needed.",
    faq: {
      question: "Does the extension mean I can submit an application today?",
      answer: "Ask your bank whether it has opened intake under the extended scheme and which channel to use. The Cabinet release announces the extension and loan terms.",
    },
  },
  "pmegp": {
    overview: "PMEGP helps eligible applicants establish a new microenterprise through a bank loan and margin-money subsidy. Project cost, location and applicant category can affect the assistance available.",
    beforeYouStart: "Use realistic equipment estimates and working-capital figures in your project report. Check the applicable implementing agency, bank and training requirements on the PMEGP portal.",
    faq: {
      question: "Is the subsidy paid to me up front?",
      answer: "The assistance is linked to the financed project and follows the scheme's bank adjustment and verification rules. Ask the financing bank how it will be recorded.",
    },
  },
  "nps": {
    overview: "NPS is a market-linked retirement account administered under PFRDA rules. Subscribers make contributions and choose from the investment or pension fund options available for their account.",
    beforeYouStart: "Review investment risk, charges, nomination, and current exit rules before opening an account. If you already have a PRAN, check the official route for using or updating it.",
    faq: {
      question: "Is my investment return fixed?",
      answer: "NPS investment performance depends on the funds and asset allocation. Read the account disclosures and compare withdrawal and annuity options separately.",
    },
  },
  "kcc": {
    overview: "A Kisan Credit Card is a bank credit facility for eligible farming and allied needs. The lender assesses a working limit using the activity, scale and supporting records.",
    beforeYouStart: "Take documents that describe the crop or allied activity and its funding needs. Ask the bank to distinguish the normal interest rate from any available prompt-repayment incentive.",
    faq: {
      question: "Is the card itself a grant or crop policy?",
      answer: "KCC is credit that must be repaid. Crop insurance has a separate enrolment and confirmation process, even when handled at the same branch.",
    },
  },
  "bbbp": {
    overview: "Beti Bachao Beti Padhao is a public programme that promotes girls' survival, education and participation. Much of its work happens through district departments, schools and community outreach.",
    beforeYouStart: "Ask the district Women and Child Development office about local activities or referral services. For a personal scholarship or savings product, use the relevant programme's own application channel.",
    faq: {
      question: "Is there a BBBP cash form for parents?",
      answer: "There is no individual BBBP cash application. Ignore offers that request payment or personal documents to release a BBBP benefit.",
    },
  },
  "pmuy": {
    overview: "PM Ujjwala helps eligible households access an LPG connection in the name of an adult woman. The distributor verifies the household and the application before releasing the connection.",
    beforeYouStart: "Check the family's existing LPG record and ask the distributor what household-composition proof it accepts. Migrant applicants can ask about the declaration listed in the current form.",
    faq: {
      question: "Are future LPG refills always free?",
      answer: "Check the latest refill policy with the distributor. Support provided with a new connection and any subsidy on later refills follow separate provisions.",
    },
  },
  "jjm": {
    overview: "Jal Jeevan Mission works through village water supply projects to provide functional household tap connections in rural areas. Local implementation and connection status depend on the state and village.",
    beforeYouStart: "If the household has no connection, ask the gram panchayat or village water committee whether the address is on its list and what stage the project has reached.",
    faq: {
      question: "Where should I report an installed tap that does not work?",
      answer: "Start with the local water committee or implementing department. Share the village, connection location and problem so they can check the local system.",
    },
  },
  "pmsym": {
    overview: "PM-SYM is a contribution-based pension for eligible unorganised workers. The subscriber and government contributions are linked to the worker's enrolment and ongoing payments.",
    beforeYouStart: "Check your occupation and eligibility with the enrolment centre. Ask for the age-based contribution amount and confirm the account from which future payments will be debited.",
    faq: {
      question: "What if a monthly debit fails?",
      answer: "Ask the enrolment centre or official help channel about settling missed contributions and any applicable charge. Review the account mandate before the next due date.",
    },
  },
  "pm-kmy": {
    overview: "PM Kisan Maandhan is a contributory pension for eligible small and marginal farmers. It is distinct from PM-KISAN income support and has its own enrolment conditions.",
    beforeYouStart: "Take the land and bank documents requested by the enrolment centre. Confirm the contribution amount and how it will be collected before authorising payments.",
    faq: {
      question: "Does PM-KISAN registration also enrol me in Maandhan?",
      answer: "The pension requires separate enrolment. Ask the official centre to check your pension status if you are unsure whether an application was completed.",
    },
  },
  "ncs": {
    overview: "National Career Service connects job seekers with vacancy listings, career resources and support channels. Individual employers set their own selection criteria and make hiring decisions.",
    beforeYouStart: "Complete your profile with skills, experience and preferred locations. Read the vacancy's employer information and requirements before sending documents.",
    faq: {
      question: "Should I pay an NCS registration or interview fee?",
      answer: "NCS says its portal services are free. Verify unexpected messages through the official help channel, especially if someone asks for payment or banking details.",
    },
  },
  "pmmvy": {
    overview: "PMMVY provides maternity benefit to eligible applicants under programme rules. Registration and payment stages can depend on health, birth and other records recorded for the claim.",
    beforeYouStart: "Ask your Anganwadi worker or the official portal which records and deadlines apply to your case. Check that the applicant's name matches the bank and programme records.",
    faq: {
      question: "Who should I contact if a payment is pending?",
      answer: "Ask the Anganwadi worker or programme office to check the application stage. Use the official portal to review any record mismatch before resubmitting.",
    },
  },
  "pm-poshan": {
    overview: "PM POSHAN delivers cooked meals through eligible schools. The school and education department run the programme and maintain the meal arrangements.",
    beforeYouStart: "If an enrolled child is missing meals, raise it with the school and ask the school management committee or education office for the local grievance channel if needed.",
    faq: {
      question: "Do parents have to submit a separate meal application?",
      answer: "The usual route is through the child's school. Ask the school to verify the child's enrolment and coverage for the applicable classes.",
    },
  },
  "swayam": {
    overview: "SWAYAM offers online courses from participating institutions across academic and professional subjects. Each course sets its own timetable, assessment and certificate arrangements.",
    beforeYouStart: "Check the course language, closing date, weekly workload and exam registration terms before enrolling. If you need academic credit, ask your institution whether it accepts that course.",
    faq: {
      question: "Does enrolling register me for the certificate exam?",
      answer: "Follow the course's exam notice. Certificate exams typically require a separate registration, and a fee or minimum score may apply.",
    },
  },
  "abha": {
    overview: "ABHA is a digital health identifier under the Ayushman Bharat Digital Mission. Participating providers can link health records and share them through a consent-based process.",
    beforeYouStart: "Use the official ABHA service or a participating facility. Before approving a request, check who is requesting the records, why and for how long.",
    faq: {
      question: "Can I use an ABHA number to pay a hospital bill?",
      answer: "ABHA supports health record access. Check any insurance or PM-JAY entitlement separately before relying on financial cover.",
    },
  },
  "pmsby": {
    overview: "PMSBY is renewable accident insurance offered through participating account providers. Its insured events and exclusions are set out in the official scheme terms.",
    beforeYouStart: "Check that the premium debit succeeded, and keep the participating account and nominee details current. Save the bank or insurer details for a future claim.",
    faq: {
      question: "Will PMSBY reimburse my hospital costs after an accident?",
      answer: "The policy pays the defined accident death or disability benefit. It does not reimburse ordinary accident treatment expenses.",
    },
  },
  "pmjjby": {
    overview: "PMJJBY is renewable life cover through a participating bank or post-office account. Annual premium collection, policy dates and any waiting period in the terms can affect a claim.",
    beforeYouStart: "Check the premium debit in your statement, and tell your nominee which account carries the cover. Ask the account provider for the current enrolment terms.",
    faq: {
      question: "How can a nominee begin a claim?",
      answer: "Contact the bank or post office that enrolled the member. Ask for its claim form, the insurer's requirements and the documents needed for proof of death and claimant identity.",
    },
  },
  "ignoaps": {
    overview: "IGNOAPS is an old-age social pension under the National Social Assistance Programme. States administer applications and may add their own contribution or offer a separate state pension.",
    beforeYouStart: "Before applying, confirm the relevant state scheme, how the office verifies household eligibility, and what proof it accepts for age and residence.",
    faq: {
      question: "Why might the payout differ by state?",
      answer: "The Centre's contribution and any state top-up are separate. Ask the state welfare office which amount it has sanctioned for the beneficiary.",
    },
  },
  "day-nrlm": {
    overview: "DAY-NRLM helps eligible rural households through women's self-help groups and local livelihoods institutions. Support may include group training, savings, bank linkage and business guidance.",
    beforeYouStart: "Ask the village-level group or block livelihoods mission about joining and regular savings obligations. Confirm which type of support the group is actually eligible to request.",
    faq: {
      question: "Can I apply directly for the group's revolving fund?",
      answer: "The group and mission handle group-level support. Talk to the group or federation about how it applies and how funds are managed.",
    },
  },
  "digilocker": {
    overview: "DigiLocker lets users fetch records from participating issuers and keep personal uploads in the same account. An issuer-fetched document can be verified against the issuing organisation's record.",
    beforeYouStart: "If a document fails to fetch, verify the issuer, record number and personal details. Use the issuer's correction process if its record is wrong.",
    faq: {
      question: "Is an uploaded scan the same as an issued document?",
      answer: "A personal upload is your stored copy. A document in Issued Documents comes from the issuer and has the platform's verification features.",
    },
  },
  "umang": {
    overview: "UMANG brings services from many central and state departments into a common app and website. Each department still runs its own service and sets the application rules.",
    beforeYouStart: "Search by the department or the exact service name. Read its requirements before submitting and keep any acknowledgement number returned by the service.",
    faq: {
      question: "Where should I follow up on a delayed application?",
      answer: "Use the department's status tool or help channel shown for that service. Share your acknowledgement reference rather than creating a duplicate application.",
    },
  },
  "pmjdy": {
    overview: "Jan Dhan provides access to basic banking for eligible people, including a basic savings account that can receive eligible transfers. Any card insurance or overdraft depends on its own terms.",
    beforeYouStart: "Ask the bank about accepted KYC documents, nominee registration, card terms and how you can access statements before opening the account.",
    faq: {
      question: "Will opening an account automatically start government payments?",
      answer: "An account can receive transfers after the relevant programme approves eligibility and links the account correctly. Opening the account alone does not enrol you in those programmes.",
    },
  },
  "onorc-nfsa": {
    overview: "One Nation One Ration Card helps eligible NFSA households access their existing foodgrain entitlement when away from their home ration shop. The household's entitlement stays tied to the issued ration card.",
    beforeYouStart: "Before travelling, confirm the member details and portability setup with the ration office. At the destination, check which fair price shop processes portable transactions.",
    faq: {
      question: "Do I need a second ration card for the destination state?",
      answer: "Portability uses the existing eligible card. Ask the destination shop or state food helpline to check the card and available balance if a transaction fails.",
    },
  },
} satisfies Record<string, SchemeBrief>;

export type SchemeBriefId = keyof typeof SCHEME_BRIEFS;
