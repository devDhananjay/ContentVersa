import type { SchemeBriefId, SchemeQuestion } from "./scheme-briefs";

type SchemeGuide = {
  eligibilityChecks: [string, string];
  benefitDetails: string;
  followUp: string;
  questions: [SchemeQuestion, SchemeQuestion, SchemeQuestion, ...SchemeQuestion[]];
};

export const SCHEME_GUIDES: Record<SchemeBriefId, SchemeGuide> = {
  "cm-kamal-yojana": {
    eligibilityChecks: [
      "Confirm that you meet the age rule on 1 January 2027 and that no other woman in your family has already applied.",
      "Compare your EPIC or Form 6 reference with your Aadhaar and check that the account in your own name is ready for DBT.",
    ],
    benefitDetails: "District approval precedes the first transfer. Training for the selected business or verification of qualifying prior training is checked separately for the second.",
    followUp: "Use your application number on the official Status page. If you started with a Form 6 reference, update the application when your EPIC is issued. The first payment follows verification and district approval, and the second depends on the training requirement.",
    questions: [
      {
        question: "Has the scheme been extended to transgender applicants?",
        answer: "The Uttar Pradesh Cabinet approved their inclusion on 17 December 2026. The criteria on this page describe the published women's application form. Check the official portal or contact the Department of Women Welfare for the current process for transgender applicants.",
        source: { href: "https://x.com/UPGovt/status/2133490020103442844", label: "Uttar Pradesh government announcement" },
      },
      {
        question: "Can I apply while my voter ID is being issued?",
        answer: "Use the Form 6 reference from your voter registration to start. Update the application with the EPIC number when your voter ID is issued to complete voter verification.",
      },
      {
        question: "How do I check my application status?",
        answer: "Open Application Status on the official CM Kamal portal. Enter the application number from your submission and follow the prompts to see the current stage.",
      },
      {
        question: "What if I need help filling in the application?",
        answer: "The official portal has an assisted application option. You can also ask a Common Service Centre (CSC) for help with the online form.",
      },
    ],
  },
  "kanya-sumangala-yojana": {
    eligibilityChecks: [
      "Confirm that the girl's family meets the Uttar Pradesh residence and income rules.",
      "Match the girl's milestone to one of the six stages and check the family-size rule before selecting it.",
    ],
    benefitDetails: "The six payments are ₹5,000 for birth, ₹2,000 for completing infant vaccination, ₹3,000 for Class 1 admission, ₹3,000 for Class 6, ₹5,000 for Class 9 and ₹7,000 for admission to an eligible degree or diploma of at least two years.",
    followUp: "Keep the reference for the specific stage you submit. Review that stage in Citizen Services if the portal requests new proof or if a payment is missing.",
    questions: [
      {
        question: "Which stage should I choose?",
        answer: "Match the application to the milestone already reached, such as completed infant vaccination or admission to a qualifying course.",
      },
      {
        question: "Do I need the same documents at each stage?",
        answer: "Keep the family documents ready and add the proof for that stage, such as a vaccination record or enrolment record.",
      },
      {
        question: "What if my family has twins or an adopted child?",
        answer: "Check the portal's family-limit exceptions and the documents required for your circumstances.",
      },
    ],
  },
  "ladli-behna-yojana": {
    eligibilityChecks: [
      "Check Madhya Pradesh residence, marital category and the age cutoff for the current enrolment round.",
      "Verify that the Samagra member record and Aadhaar eKYC are complete and that your personal bank account can receive DBT.",
    ],
    benefitDetails: "The transfer goes to the approved woman's own account. A completed Samagra record and a DBT-enabled account are separate checks to resolve if payment is delayed.",
    followUp: "Keep the acknowledgement issued at the office or camp. Use the application status option, and ask the ward or panchayat office which record needs correction if verification is pending.",
    questions: [
      {
        question: "Can I use another family member's bank account?",
        answer: "The payment goes to an eligible beneficiary's own Aadhaar-linked, DBT-enabled account.",
      },
      {
        question: "Where can I enrol if online registration is unavailable?",
        answer: "Ask the gram panchayat or ward office when designated camps or offices are accepting applications.",
      },
      {
        question: "What should I check if my instalment did not arrive?",
        answer: "Compare the approval status and Samagra eKYC, then ask the bank whether your account is ready to receive DBT.",
      },
    ],
  },
  "majhi-ladki-bahin-yojana": {
    eligibilityChecks: [
      "Check that you are a Maharashtra resident aged 21–65 and that family income meets the ceiling.",
      "Review the household exclusions and confirm which residence, ration-card or income proof the current window accepts.",
    ],
    benefitDetails: "This is a recurring payment for approved beneficiaries. Use the Maharashtra portal or district office to confirm the current rate and whether any identity re-verification applies.",
    followUp: "Check your application and eKYC status on the state portal. If the online window is unavailable, take your existing application reference to the local Women and Child Development office for guidance.",
    questions: [
      {
        question: "Do I need to complete eKYC for an existing application?",
        answer: "Open the official portal and follow the instructions shown for your account and the current verification round.",
      },
      {
        question: "Can a ration card be used as income proof?",
        answer: "Check whether your card category is accepted for the current application window. Otherwise prepare the income proof the portal asks for.",
      },
      {
        question: "Which account receives the money?",
        answer: "Prepare a personal Aadhaar-linked account and check the details on your application before the first transfer.",
      },
    ],
  },
  "subhadra-yojana": {
    eligibilityChecks: [
      "Check the applicant's date of birth in Aadhaar against the qualifying date.",
      "Verify NFSA or SFSS coverage or the alternative income route, then check exclusions for existing government assistance.",
    ],
    benefitDetails: "The five-year maximum assumes you remain eligible throughout. A beneficiary can check payments for each eligible year separately.",
    followUp: "Use the official SUBHADRA status option after submitting through a designated centre. If an approved instalment is missing, check whether your own Aadhaar-seeded account is enabled for DBT.",
    questions: [
      {
        question: "Is the full five-year amount paid together?",
        answer: "Payments follow the instalment schedule in each year that you meet the scheme's eligibility.",
      },
      {
        question: "Can someone else's bank account receive the instalment?",
        answer: "The scheme uses the eligible applicant's personal Aadhaar-linked, DBT-enabled account.",
      },
      {
        question: "Where do I submit the form?",
        answer: "Use a centre named in the official enrolment instructions. The scheme application is free.",
      },
    ],
  },
  "annapurna-yojana-west-bengal": {
    eligibilityChecks: [
      "Check West Bengal residence, the qualifying age band and the tax and employment exclusions.",
      "If you received Lakshmir Bhandar, check the migrated family record before submitting a fresh form.",
    ],
    benefitDetails: "Previously enrolled Lakshmir Bhandar beneficiaries can check the migrated record. The department may ask for verification before processing payments under Annapurna.",
    followUp: "Use the citizen area of the family data portal with the mobile number used on the form. If the record needs attention, take your reference and identity documents to the office where you submitted it.",
    questions: [
      {
        question: "Do existing Lakshmir Bhandar beneficiaries need a new form?",
        answer: "Check whether your record has migrated and follow any state verification instructions before applying again.",
      },
      {
        question: "What if I cannot submit online?",
        answer: "Ask your BDO, SDO or, in Kolkata, the relevant municipal ward office about the Family Level Data Collection form.",
      },
      {
        question: "Is every application paid immediately?",
        answer: "The state verifies the household record and eligibility before approving payment.",
      },
    ],
  },
  "pm-surya-ghar": {
    eligibilityChecks: [
      "Check that your electricity consumer number is for a residential connection and that you have a suitable roof.",
      "Confirm your DISCOM's feasibility and commissioning requirements and compare registered vendor quotations.",
    ],
    benefitDetails: "The subsidy is paid through the portal process after commissioning. The installation bill and any remaining cost depend on the vendor quote, equipment and local requirements.",
    followUp: "Track approval, installation, commissioning and the subsequent subsidy request separately in the national portal. Keep the vendor invoice and the consumer number available for follow-up with the DISCOM.",
    questions: [
      {
        question: "Should I order the panels before the DISCOM checks feasibility?",
        answer: "Confirm the approval and vendor selection steps on the portal before committing to an installation.",
      },
      {
        question: "Can I choose any solar vendor?",
        answer: "Use a vendor registered for the scheme in the national portal and confirm pricing and warranty in writing.",
      },
      {
        question: "At what point do I claim the subsidy?",
        answer: "Follow the portal's commissioning workflow after installation, then complete the subsidy request with the required account details.",
      },
    ],
  },
  "pm-kisan": {
    eligibilityChecks: [
      "Check that your household meets the scheme's landholding family definition and review the published exclusions.",
      "Compare the name on the land record, Aadhaar and bank records before completing eKYC.",
    ],
    benefitDetails: "The payment is credited by DBT in successive instalments. Check each instalment on the beneficiary record if the bank credit is missing.",
    followUp: "Open Know Your Status with your registration record. Identify whether land verification, eKYC or bank validation is pending and contact the relevant office with that specific issue.",
    questions: [
      {
        question: "Can I send a second registration if my first is pending?",
        answer: "Check the existing registration before filing again. Use its status to identify what needs correction.",
      },
      {
        question: "Who checks the landholding record?",
        answer: "The state or union territory administration validates eligible farmer family records. Ask the local agriculture office how to correct a mismatch.",
      },
      {
        question: "Is PM-KISAN also crop insurance or a pension?",
        answer: "PM-KISAN provides income support. Crop insurance and the farmer pension have separate enrolment and eligibility rules.",
      },
    ],
  },
  "pmfby": {
    eligibilityChecks: [
      "Check that your crop and area appear in the notification for the current season.",
      "Review the enrolment cutoff, coverage, premium and which losses must be reported individually.",
    ],
    benefitDetails: "A policy covers the specified crop, insured area and season. Claim assessment depends on the notified risk and whether the policy requires an individual loss report.",
    followUp: "Use the policy ID or application details to check status on PMFBY. For a reported loss, retain the report reference and follow it up through the insurer or the portal's grievance channel.",
    questions: [
      {
        question: "Are all crops insured in my village?",
        answer: "The state notification lists the crop-area combinations covered for that season.",
      },
      {
        question: "Is the receipt enough to check my cover?",
        answer: "Use the receipt or policy ID to verify the recorded crop, area and season before assuming your plot is covered.",
      },
      {
        question: "Does the reporting route vary with the type of loss?",
        answer: "Yes. Check the notification or policy to see which losses require a separate report and which route and deadline apply.",
      },
    ],
  },
  "ssy": {
    eligibilityChecks: [
      "Check the girl's age at opening and the family account limit, including any exception for multiple births.",
      "Bring the child's birth record and guardian KYC, and ask the branch about the deposit and withdrawal schedule.",
    ],
    benefitDetails: "A guardian contributes to the girl's account under the small-savings rules. Ask the account office about the current rate, contribution period and amount that may be withdrawn for a qualifying purpose.",
    followUp: "Keep the passbook or account details and review each deposit. Ask the account office what records it needs before a transfer, eligible education withdrawal or maturity request.",
    questions: [
      {
        question: "Who operates the account while the child is young?",
        answer: "The parent or legal guardian opens the account in the girl's name and manages it under the scheme rules.",
      },
      {
        question: "Which interest rate should I plan with?",
        answer: "Ask the account office for the notified small-savings rate and how changes apply to the account.",
      },
      {
        question: "Can I open it through any banking app?",
        answer: "Use an authorised bank or post office and follow its account-opening and verification process.",
      },
    ],
  },
  "nsp-scholarship": {
    eligibilityChecks: [
      "Choose the correct scholarship and check its academic year, applicant category, income or merit rules and closing date.",
      "Check whether you need a fresh or renewal form and which institute must verify it.",
    ],
    benefitDetails: "NSP hosts multiple schemes. The amount, eligible expenses, renewal conditions and disbursement schedule come from the scholarship you select.",
    followUp: "Save both your OTR reference and the scholarship application number. Watch the verification status and contact the institute scholarship office if its stage remains pending or it asks for a correction.",
    questions: [
      {
        question: "Do all NSP scholarships have the same deadline?",
        answer: "Each listing sets its own dates and verification schedule for the academic year.",
      },
      {
        question: "Should I choose fresh or renewal?",
        answer: "Use the listing's instructions and your previous award record to select the correct route.",
      },
      {
        question: "What if my college does not appear in the form?",
        answer: "Confirm the registered institute name with the scholarship office before selecting an institution or submitting the form.",
      },
    ],
  },
  "apy": {
    eligibilityChecks: [
      "Check that you meet the citizenship, age and savings-account requirements.",
      "Review the income-tax payer restriction before enrolment and make sure the account can fund the contribution for the pension tier you choose.",
    ],
    benefitDetails: "The contribution you pay depends on your age at entry and your chosen pension tier. Ask the enrolment provider for the contribution chart before choosing.",
    followUp: "After registration, confirm the pension tier and nominee details and review the first debit. If a contribution is missed, ask the bank or post office to check the mandate and account balance.",
    questions: [
      {
        question: "How is my monthly contribution decided?",
        answer: "The amount depends on your age at entry and the pension tier selected. Ask the enrolment provider for the contribution chart.",
      },
      {
        question: "Can I choose any monthly pension amount?",
        answer: "APY offers defined pension tiers. Select one of the amounts offered during enrolment.",
      },
      {
        question: "Where do I update nominee or contribution instructions?",
        answer: "Contact your APY service provider with your account reference and ask which change form applies.",
      },
    ],
  },
  "scss": {
    eligibilityChecks: [
      "Check the standard age requirement or the special age and retirement conditions for your category.",
      "Ask the account office what evidence it needs if you qualify through early civilian or defence retirement.",
    ],
    benefitDetails: "Interest payments come from the deposited principal under the notified rate. Check the rate at opening and how the branch handles extension, closure and payout.",
    followUp: "Check the opening record for the deposit, nominee and payout account. Ask the branch about the maturity date and the procedure before closing or extending the account.",
    questions: [
      {
        question: "How do I find the rate for a new account?",
        answer: "Check the notified rate for the opening quarter at the authorised bank or post office.",
      },
      {
        question: "Can I withdraw the deposit whenever I need it?",
        answer: "Ask the branch about premature closure rules and the deduction that may apply to your account.",
      },
      {
        question: "How does SCSS pay out?",
        answer: "The scheme pays interest periodically on the amount deposited. Ask the branch where the quarterly credit will appear.",
      },
    ],
  },
  "pmay": {
    eligibilityChecks: [
      "Choose the urban or rural route based on the location of the house.",
      "Check the household's housing ownership, previous assistance and the eligibility rules for the relevant component or survey.",
    ],
    benefitDetails: "Urban assistance depends on the applicable PMAY-U 2.0 component. Rural housing follows the PMAY-G beneficiary and sanction process. Confirm the applicable record before planning construction or purchase.",
    followUp: "Keep the urban application reference and follow up through the official portal or local urban body. For rural housing, ask the gram panchayat to verify the household's survey or beneficiary record and its current stage.",
    questions: [
      {
        question: "Can I use the urban portal for rural housing?",
        answer: "For a rural address, use the rural beneficiary or survey route through the gram panchayat.",
      },
      {
        question: "Is the assistance the same under every component?",
        answer: "The benefit and documents depend on the component and location. Check the applicable guidelines before planning the purchase or construction.",
      },
      {
        question: "Does past housing assistance affect eligibility?",
        answer: "Prior assistance can affect eligibility. Check the look-back rule in the urban guidelines or confirm the rural criteria with the local office.",
      },
    ],
  },
  "pmjay": {
    eligibilityChecks: [
      "Check the household in the beneficiary portal or ask about the applicable senior-citizen route for age 70 and above.",
      "Confirm that the treating hospital and procedure are covered by the applicable PM-JAY package.",
    ],
    benefitDetails: "Check the treatment package with the hospital's Ayushman desk. The 70-plus route has its own enrolment and family coverage rules, which NHA explains in its senior-citizen guidance.",
    followUp: "Keep the verified Ayushman Card available. Before planned treatment, ask the hospital's Ayushman desk to check the package, authorisation process and what it covers.",
    questions: [
      {
        question: "Does any hospital accept Ayushman Cards?",
        answer: "Check for a PM-JAY empanelled hospital and verify that it is authorised for the required treatment package.",
      },
      {
        question: "Does the card cover every outpatient expense?",
        answer: "PM-JAY chiefly covers eligible secondary and tertiary hospitalisation packages. Confirm the specific service with the hospital.",
      },
      {
        question: "What if my household is missing from the portal?",
        answer: "Ask the official beneficiary support channel or a hospital Ayushman desk which verification or state route applies.",
      },
    ],
  },
  "pm-vishwakarma": {
    eligibilityChecks: [
      "Confirm that your current traditional trade is one of the specified trades and that you meet the age requirement.",
      "Review the household and prior-credit restrictions on the portal before registering at a CSC.",
    ],
    benefitDetails: "Certification, training, toolkit assistance and an enterprise loan have distinct steps. Check the status and conditions of the specific benefit you need.",
    followUp: "Follow verification through the official portal or CSC. Ask separately about training, toolkit assistance and a credit request, since each can have its own stage and requirements.",
    questions: [
      {
        question: "How do I check if my trade is covered?",
        answer: "Compare the work you actually do with the official trade list before filing through a CSC.",
      },
      {
        question: "Do I receive toolkit assistance as soon as I register?",
        answer: "Check the scheme's training and toolkit workflow after verification with the CSC.",
      },
      {
        question: "How do I correct the trade or profile on my form?",
        answer: "Contact the CSC or official support channel with your registration reference before creating another application.",
      },
    ],
  },
  "mudra": {
    eligibilityChecks: [
      "Identify the activity, amount needed and the loan category that fits the enterprise.",
      "Check that you can supply the lender's business, identity and financial documents for that category.",
    ],
    benefitDetails: "The lender decides the approved loan amount and instalments. Compare the interest, repayment period and eligible loan category before taking the credit.",
    followUp: "Keep the lender's acknowledgement. Follow up for the appraisal result and read the sanction letter, including interest, fees and repayment terms, before accepting the loan.",
    questions: [
      {
        question: "Is MUDRA a grant for starting a business?",
        answer: "MUDRA is credit that you repay under the participating lender's terms.",
      },
      {
        question: "Which category should I select?",
        answer: "Use your funding requirement and the current eligibility for Shishu, Kishore, Tarun or Tarun Plus to discuss the correct category with the lender.",
      },
      {
        question: "Are the repayment terms the same for every lender?",
        answer: "Compare the actual offer from each eligible lender. The rate, fees and instalments depend on the approval.",
      },
    ],
  },
  "skill-india": {
    eligibilityChecks: [
      "Review the minimum education or experience for the exact course.",
      "Check whether delivery is online or in person, and whether assessment, certification or fees apply.",
    ],
    benefitDetails: "Training content, assessment, fees and certificate availability depend on the selected course. Check the awarding body and entry requirements in the listing.",
    followUp: "Save your enrolment or batch details and follow the provider's attendance and assessment instructions. Ask the provider to confirm certificate issuance after you meet the course requirements.",
    questions: [
      {
        question: "Can I enrol if I am already working?",
        answer: "Course eligibility and schedules vary. Check the listing for prerequisites and whether the training timetable fits.",
      },
      {
        question: "How do I compare two training listings?",
        answer: "Compare the qualification or course outcome, hours, training centre, fees and assessment before choosing.",
      },
      {
        question: "Where do I follow up on my certificate?",
        answer: "Contact the listed training provider with the batch or learner reference and ask whether the assessment was recorded.",
      },
    ],
  },
  "eshram": {
    eligibilityChecks: [
      "Check the age and unorganised worker category and review the EPFO or ESIC membership exclusions.",
      "Pick the occupation that reflects your actual work and prepare Aadhaar and the mobile verification details.",
    ],
    benefitDetails: "The UAN identifies the worker record used for links to other programmes. A linked service still applies its own eligibility and approval process.",
    followUp: "Save your UAN. Update the existing worker profile if the recorded occupation or contact details change, and check linked benefits through their own official channels.",
    questions: [
      {
        question: "Should I make a new registration after changing jobs?",
        answer: "Update the existing eShram profile when possible and keep the UAN for reference.",
      },
      {
        question: "What if my mobile is unavailable for online verification?",
        answer: "Ask a CSC which assisted verification options it supports before trying to register again.",
      },
      {
        question: "How do I find a linked benefit?",
        answer: "Check which service is listed for your profile and then verify its own eligibility and application rules.",
      },
    ],
  },
  "pm-svanidhi": {
    eligibilityChecks: [
      "Confirm that you are a street vendor in a covered area.",
      "Check whether you have a vendor certificate or need the urban local body's recommendation before filing.",
    ],
    benefitDetails: "Each tranche is a new stage of working-capital credit. Earlier repayment and lender checks affect when you can request the next one.",
    followUp: "Save the application reference and follow appraisal with the lender or local body. After disbursement, track repayments and the official eligibility for the next tranche separately.",
    questions: [
      {
        question: "What if I have no vending certificate?",
        answer: "Ask your urban local body whether you can obtain the recommendation required for your case.",
      },
      {
        question: "Is the funding paid as a grant?",
        answer: "The assistance is a working-capital loan with repayment terms. Check any separate incentive in the official scheme notice.",
      },
      {
        question: "Who finalises the application?",
        answer: "The local body can help verify vendor details. The lender appraises and sanctions the loan.",
      },
    ],
  },
  "standup-india": {
    eligibilityChecks: [
      "Confirm that the borrower category and the proposed new business fit the continuation announcement.",
      "Ask the bank which ownership, project cost and contribution requirements it uses for the extended scheme.",
    ],
    benefitDetails: "The approved framework allows a term loan or a composite loan that includes working capital. Ask the bank how it would assess your project and your own contribution.",
    followUp: "Get the bank's confirmation of the current intake route and keep the project report and application acknowledgement. Track appraisal and read the final sanction terms before committing business funds.",
    questions: [
      {
        question: "Do existing business expansions qualify under the same route?",
        answer: "The Cabinet continuation targets new ventures. Ask the bank about the correct option for an expansion.",
      },
      {
        question: "Which business activities are covered?",
        answer: "The Cabinet announcement lists manufacturing, services, trading and allied agricultural activities.",
      },
      {
        question: "Does the credit guarantee remove the need for loan appraisal?",
        answer: "The participating bank still assesses the borrower and project and decides the sanction.",
      },
    ],
  },
  "pmegp": {
    eligibilityChecks: [
      "Confirm that the enterprise is new and that you meet the age and household rules.",
      "Check the education requirement for your project size and the funding ceiling for the activity before preparing estimates.",
    ],
    benefitDetails: "The margin-money subsidy is attached to a bank-financed project. Ask the bank how and when it adjusts the subsidy against the loan.",
    followUp: "Keep the KVIC portal acknowledgement and follow both the task force and the bank review. Ask the financing bank how margin money is handled and what conditions must be satisfied after sanction.",
    questions: [
      {
        question: "Does an existing enterprise qualify for this new-project route?",
        answer: "This route is for a new micro-enterprise. Ask KVIC about any separate provision for upgrading existing units.",
      },
      {
        question: "When do I need proof of education?",
        answer: "Check the manufacturing or service project cost against the threshold in the current PMEGP guidelines.",
      },
      {
        question: "Who decides whether I get the loan?",
        answer: "The programme and bank reviews are separate. The financing bank assesses the credit proposal.",
      },
    ],
  },
  "nps": {
    eligibilityChecks: [
      "Check the current entry conditions for the NPS account type you want.",
      "Compare pension funds, investment allocation and costs, and read the withdrawal terms before contributing.",
    ],
    benefitDetails: "Contributions are invested through the chosen pension fund and allocation. The account value can change with markets, and exit and annuity rules affect how it is paid out.",
    followUp: "Keep your PRAN and verify that contributions appear in the account statement. Use your recordkeeper or Point of Presence to update personal details and ask about current exit options.",
    questions: [
      {
        question: "How do I choose an allocation?",
        answer: "Review the available asset classes and whether you want to select the mix or let the age-based option allocate it.",
      },
      {
        question: "Can I use NPS like a regular savings account?",
        answer: "Review the rules for partial withdrawals, exit and annuity before setting aside funds.",
      },
      {
        question: "Where can I check my contributions?",
        answer: "Use your recordkeeper's account access and compare the statement with your payment receipts.",
      },
    ],
  },
  "kcc": {
    eligibilityChecks: [
      "Check what land, tenancy or allied-activity records the bank accepts.",
      "Ask how the seasonal limit, interest rate and renewal are calculated for your activity.",
    ],
    benefitDetails: "The approved limit is designed for recurring cultivation or allied expenses. Confirm what you can draw, how repayment fits your season and when the bank reviews the limit.",
    followUp: "Keep the sanction and repayment schedule. Before each renewal, confirm the limit and any applicable prompt-repayment incentive, and check crop insurance separately.",
    questions: [
      {
        question: "Can someone farming leased land ask for KCC?",
        answer: "Ask the bank which tenancy or cultivation records it accepts for its appraisal.",
      },
      {
        question: "Is the same interest rate available every year?",
        answer: "The applicable rate and incentives depend on the bank and current government notification. Confirm them at renewal.",
      },
      {
        question: "Does KCC cover dairy or fisheries?",
        answer: "Ask about limits and evidence for the eligible allied activity you carry out.",
      },
    ],
  },
  "bbbp": {
    eligibilityChecks: [
      "Identify whether you need programme information, a scholarship, or a savings account for a girl child.",
      "Check Ministry or district notices for local BBBP outreach and check the separate scheme page for any individual benefit you want.",
    ],
    benefitDetails: "Districts implement the programme through outreach and coordination across departments. Check local notices if you want to participate in an activity.",
    followUp: "For a local awareness or district activity, ask the district Women and Child Development office. For a scholarship or savings application, keep the reference issued by that separate scheme.",
    questions: [
      {
        question: "What does the programme fund?",
        answer: "It supports district action and public outreach on issues affecting girls, including education and the child sex ratio.",
      },
      {
        question: "Where can a student apply for financial help?",
        answer: "Check the National Scholarship Portal for a scholarship whose rules match the student and academic year.",
      },
      {
        question: "Which scheme offers a savings account for a girl child?",
        answer: "Check Sukanya Samriddhi at an authorised bank or post office, including the age and account-opening rules.",
      },
    ],
  },
  "pmuy": {
    eligibilityChecks: [
      "Confirm that an adult woman will apply on behalf of an eligible household.",
      "Check the accepted household record and whether anyone in the household already has an LPG connection.",
    ],
    benefitDetails: "The eligible connection is issued in the woman's name. Confirm the first-refill support with the distributor and check current terms for later refills.",
    followUp: "Keep the distributor or online application reference. Ask the LPG distributor which eligibility check is pending and what the sanctioned connection and refill terms include before collection.",
    questions: [
      {
        question: "Who should apply for the LPG connection?",
        answer: "The application is made in the adult woman's name if the household meets the notified criteria.",
      },
      {
        question: "Can a household with an existing LPG connection apply again?",
        answer: "The scheme is for qualifying households without an existing LPG connection. Ask the distributor to verify the household record if it is disputed.",
      },
      {
        question: "How do I know which items are included?",
        answer: "Ask the distributor for the approved connection support and current refill terms and check them against the official PMUY guidance.",
      },
    ],
  },
  "jjm": {
    eligibilityChecks: [
      "Check whether your home is in a rural habitation and whether that household is listed as served.",
      "Identify whether you need a new connection or a repair to an existing tap, since the local office may handle them separately.",
    ],
    benefitDetails: "Local implementation covers the connection and water supply through the village system. Ask the panchayat about connection scheduling, supply arrangements or repairs.",
    followUp: "Keep the village and household details and any complaint or survey reference. Follow up with the gram panchayat, village water committee or state mission helpdesk if the connection remains incomplete or is not functional.",
    questions: [
      {
        question: "Can I claim the cost of arranging my own connection?",
        answer: "Ask the panchayat about the local water plan and state rules. The mission delivers household tap connections through village systems.",
      },
      {
        question: "What if the village is listed as covered but my household is missing?",
        answer: "Ask the gram panchayat to check the household record and the status of that part of the village.",
      },
      {
        question: "Who confirms any local contribution?",
        answer: "The state or local implementing office can explain the contribution, if any, under the village plan and state rules.",
      },
    ],
  },
  "pmsym": {
    eligibilityChecks: [
      "Check age, monthly income and unorganised worker status before enrolment.",
      "Verify the income-tax and EPFO, ESIC or NPS exclusions and check the contribution for your entry age.",
    ],
    benefitDetails: "The worker's age at joining determines the monthly debit. The government matches the contribution, and continued enrolment and contributions determine the pension.",
    followUp: "Keep your pension reference and track monthly contributions in the linked account. If the debit is interrupted, ask your enrolment channel what is required to resume it.",
    questions: [
      {
        question: "How much do I contribute?",
        answer: "The monthly amount depends on your age at entry. Ask the CSC for the schedule and government matching amount.",
      },
      {
        question: "When does the pension begin?",
        answer: "The scheme provides a pension after age 60 for eligible subscribers who meet the contribution rules.",
      },
      {
        question: "Can I use the same registration as eShram?",
        answer: "eShram and PM-SYM are separate. Verify and retain your PM-SYM pension enrolment and contribution details.",
      },
    ],
  },
  "pm-kmy": {
    eligibilityChecks: [
      "Check your age and the scheme's limit on cultivable landholding.",
      "Confirm the income-tax and statutory pension exclusions and ask the CSC what land proof it accepts.",
    ],
    benefitDetails: "The farmer and government contribute during the enrolment period. Ask the CSC how contributions are recorded and what happens if a debit is missed.",
    followUp: "Keep the Maandhan enrolment and your contribution details. If a debit is missing, ask the CSC or service provider to check the account and contribution record.",
    questions: [
      {
        question: "How much will be deducted each month?",
        answer: "Ask the CSC for the contribution linked to your age at registration and how the government match is recorded.",
      },
      {
        question: "When is the pension payable?",
        answer: "The pension is payable from age 60 if the contribution and scheme conditions have been met.",
      },
      {
        question: "Can landholding details from PM-KISAN be used as my enrolment?",
        answer: "Ask the CSC what evidence it accepts. Maandhan requires its own enrolment.",
      },
    ],
  },
  "ncs": {
    eligibilityChecks: [
      "Choose the job-seeker or employer account type for what you want to do.",
      "Review the vacancy's location, qualifications, deadline and employer details before applying.",
    ],
    benefitDetails: "Applicants can search vacancies and use career services where available. Hiring and interview decisions are made by the employer.",
    followUp: "Keep the vacancy reference and follow the instructions listed for that role. A Model Career Centre may help with counselling or profile questions where it operates.",
    questions: [
      {
        question: "Does creating a profile submit a job application?",
        answer: "Use the apply option on each vacancy you are interested in and meet its requirements.",
      },
      {
        question: "Can I filter jobs by the type of work I want?",
        answer: "Search listings using your location, skills or role, and read the description to check the employer's requirements.",
      },
      {
        question: "Who confirms an interview or offer?",
        answer: "The employer makes the hiring decision. Verify messages against the vacancy and official account before sharing documents.",
      },
    ],
  },
  "pmmvy": {
    eligibilityChecks: [
      "Check the childbirth order, applicant eligibility and applicable deadlines for pregnancy or child milestones.",
      "Compare the dates on the relevant health, birth or immunisation records with the evidence required for the instalment you are claiming.",
    ],
    benefitDetails: "The ₹3,000 first payment is tied to pregnancy registration and the applicable antenatal checks. The later payment depends on birth registration and completion of the first immunisation cycle. Eligible second-girl-child claims are paid as one instalment.",
    followUp: "Keep the application and milestone records. If a payment is pending, ask the Anganwadi or other registration channel which eligibility, milestone or payment check is incomplete.",
    questions: [
      {
        question: "Is the process the same for a first child and a second girl child?",
        answer: "Check the current PMMVY guidance for the birth order. Eligibility evidence and payment schedules can differ.",
      },
      {
        question: "Can I apply after the child is born?",
        answer: "The ministry allows registration up to 270 days after childbirth, subject to the other criteria. Confirm which records are due for your instalment before the deadline.",
      },
      {
        question: "How do I check how much I should receive?",
        answer: "Ask the registration channel for the amount and instalment schedule under the current rules for your birth order.",
      },
    ],
  },
  "pm-poshan": {
    eligibilityChecks: [
      "Check that the school and the child's class fall under the programme.",
      "Confirm whether the issue concerns enrolment, meal availability on school days or local delivery.",
    ],
    benefitDetails: "Schools organise the cooked meal under local implementation rules. Ask the school about the menu and serving days for the child's class.",
    followUp: "Speak to the school first and keep the dates and details of any missed meals. If unresolved, contact the block or district education office responsible for programme delivery.",
    questions: [
      {
        question: "Does the meal apply during school holidays?",
        answer: "The regular cooked meal is provided on working school days. Ask the local education office about any separately announced arrangement.",
      },
      {
        question: "Which classes are covered?",
        answer: "Check the current coverage for Bal Vatika and Classes 1–8 at your child's school.",
      },
      {
        question: "How can parents check meal arrangements?",
        answer: "Ask the school about the local menu, serving days and whom to contact with a concern.",
      },
    ],
  },
  "swayam": {
    eligibilityChecks: [
      "Check the course session, prerequisites and the study schedule.",
      "If you want a certificate or college credit, review both the course exam rules and your university's acceptance process before enrolling.",
    ],
    benefitDetails: "The course enrolment, certification exam and university credit are separate stages. Check all three requirements early if you need the course on your academic record.",
    followUp: "Check the course dashboard for assignments and exam announcements. After the assessment, follow the course provider's result and certificate process.",
    questions: [
      {
        question: "Can I follow the course without taking the exam?",
        answer: "Many courses allow learning without taking the separate certification exam. Read the specific listing.",
      },
      {
        question: "Does the certificate automatically count toward my degree?",
        answer: "Ask your university whether it accepts the course and how it records transferred credit.",
      },
      {
        question: "When should I check exam fees and dates?",
        answer: "Review the assessment notice as soon as you choose the course so you can plan for separate exam registration.",
      },
    ],
  },
  "abha": {
    eligibilityChecks: [
      "Check that you want a digital health record identifier and identify which mobile or identity verification method you can use.",
      "Before linking a record, confirm that the facility takes part in ABDM and review what you are consenting to share.",
    ],
    benefitDetails: "The account allows health records to be linked from participating providers. Review the records and permissions each time a provider requests access.",
    followUp: "Keep your ABHA number or address available for participating health facilities. Review linked records and manage access through the available consent options.",
    questions: [
      {
        question: "Can I link records from any clinic?",
        answer: "Ask the clinic whether it participates in ABDM and can share the relevant record electronically.",
      },
      {
        question: "Who controls access to my linked records?",
        answer: "Review each consent request before allowing a provider or application to access the records it lists.",
      },
      {
        question: "What is the difference between my ABHA number and address?",
        answer: "The number is the health account identifier. The address is used in the digital health ecosystem to link or exchange records.",
      },
    ],
  },
  "pmsby": {
    eligibilityChecks: [
      "Check the age requirement and eligible savings account through which you will enrol.",
      "Review the covered accidental events, annual debit and the restriction on joining through multiple accounts.",
    ],
    benefitDetails: "The benefit depends on the covered event and disability classification. Keep the insurer and bank details and ask for the relevant claim form if an accident occurs.",
    followUp: "Check that the premium was debited for the relevant policy year and retain the cover details. For a claim, contact the enrolment bank or post office and request the event-specific checklist.",
    questions: [
      {
        question: "Does enrolment through two accounts increase the cover?",
        answer: "Use one account for enrolment. Ask the bank how to resolve duplicate enrolments if they appear.",
      },
      {
        question: "What should I do if the premium was not debited?",
        answer: "Ask the enrolment provider whether cover is in force and what it requires to correct or restore enrolment.",
      },
      {
        question: "Where is an accident claim filed?",
        answer: "Contact the bank or post office through which you enrolled, with the cover details and relevant accident documents.",
      },
    ],
  },
  "pmjjby": {
    eligibilityChecks: [
      "Check the age at entry, account eligibility and the one-account restriction.",
      "Review the current premium, cover date, nominee details and any lien period before relying on the policy.",
    ],
    benefitDetails: "The nominee or eligible claimant starts the death claim through the enrolment channel. The insurer checks whether cover was in force under that policy year's terms.",
    followUp: "Confirm the first successful debit and any annual renewal debit. Make sure your nominee knows which bank holds the enrolment so they can request the correct claim forms.",
    questions: [
      {
        question: "Am I covered from the day I fill in the form?",
        answer: "Verify the policy start date after the premium debit and review any lien rule that applies to your enrolment.",
      },
      {
        question: "Can I change my nominee later?",
        answer: "Ask the enrolment bank what nomination update process it offers and confirm the record was updated.",
      },
      {
        question: "Does PMJJBY reimburse a hospital bill?",
        answer: "PMJJBY is life insurance. Review the policy for the death benefit and the claim process.",
      },
    ],
  },
  "ignoaps": {
    eligibilityChecks: [
      "Check age and whether your household meets the state's NSAP poverty criteria.",
      "Ask the state or district office which age and household proof it accepts and which pension rate applies.",
    ],
    benefitDetails: "Your final monthly payment depends on the state's approved amount. Check the sanction and disbursement record if the amount differs from the central share.",
    followUp: "Keep the acknowledgement from the welfare office, CSC or online portal. Ask the district office to check sanction and payment records if an approved instalment does not arrive.",
    questions: [
      {
        question: "Who approves the pension?",
        answer: "The state or district authority verifies eligibility and sanctions payment under the relevant local process.",
      },
      {
        question: "Can I apply if my household record is missing?",
        answer: "Ask the social welfare office which household evidence or correction route it accepts before filing again.",
      },
      {
        question: "Does the age band affect payment?",
        answer: "The central contribution differs by age band and the state may add support. Check the total payable on the state's record.",
      },
    ],
  },
  "day-nrlm": {
    eligibilityChecks: [
      "Check whether the household is covered through the state rural livelihoods mission.",
      "Identify your local self-help group and ask what membership, savings and meeting records it maintains.",
    ],
    benefitDetails: "The mission's revolving funds and financing links go through approved self-help group processes. Ask which supports the group qualifies for and how the members decide their use.",
    followUp: "Keep the group's membership or meeting record. Check funding or credit requests through the group and its local mission representative, including the bank linkage where applicable.",
    questions: [
      {
        question: "What if there is no group in my village?",
        answer: "Ask the gram panchayat or block livelihoods mission about joining a nearby group or forming one locally.",
      },
      {
        question: "Does every new member receive the same payment?",
        answer: "The mission supports groups and approved activities. Ask the group which services or funds are available to members.",
      },
      {
        question: "How do I ask about a group loan?",
        answer: "Check with the group and its bank linkage contact about group approval, documents and repayment terms.",
      },
    ],
  },
  "digilocker": {
    eligibilityChecks: [
      "Check whether the document's issuer participates in DigiLocker.",
      "Have the issuer's reference details ready, such as the certificate, roll or registration data it asks for.",
    ],
    benefitDetails: "Participating issuers can send verified files into Issued Documents. Keep uploaded personal copies and officially issued files distinct when presenting them to a service.",
    followUp: "Check Issued Documents after fetching and confirm the name, reference and issuer. If details are wrong or the record is missing, ask the issuing authority to verify its source record.",
    questions: [
      {
        question: "What if I cannot find my school board or department?",
        answer: "Check the issuer list and ask the board or department which years or document types it currently makes available.",
      },
      {
        question: "Can I correct a name on an issued certificate in DigiLocker?",
        answer: "Contact the issuer to correct the original record, then check whether the revised document can be fetched.",
      },
      {
        question: "What information should I check before sharing a file?",
        answer: "Confirm the issuer and document number, and share only the document the recipient needs.",
      },
    ],
  },
  "umang": {
    eligibilityChecks: [
      "Identify the department and exact service before opening an application.",
      "Check that service's eligibility, documents and any fee on its own form.",
    ],
    benefitDetails: "A submitted service can issue an acknowledgement through UMANG, but the department remains responsible for verification, tracking and the final result.",
    followUp: "Save the acknowledgement for the departmental service. Use its tracking option or support channel and provide that reference if the request is delayed.",
    questions: [
      {
        question: "Does UMANG replace the issuing department?",
        answer: "UMANG provides access to services. The relevant department processes and decides the request.",
      },
      {
        question: "Why do two services ask for different documents?",
        answer: "Each department sets its own rules and evidence for the particular service you select.",
      },
      {
        question: "How do I know whether the form was submitted?",
        answer: "Look for the service's own confirmation or acknowledgement after completing its final step.",
      },
    ],
  },
  "pmjdy": {
    eligibilityChecks: [
      "Check whether you already have a Jan Dhan account and review the documents the bank accepts.",
      "Ask the bank which RuPay card, insurance or overdraft conditions apply before counting on those benefits.",
    ],
    benefitDetails: "The account is a place to receive and manage funds. Confirm separately whether any DBT scheme has selected it and whether the RuPay card or overdraft conditions apply.",
    followUp: "Check the account details and ask the bank whether it is correctly linked for any specific DBT benefit you already qualify for. Review the separate card and overdraft terms with the branch.",
    questions: [
      {
        question: "Is a minimum balance required?",
        answer: "The basic scheme account has no minimum-balance requirement. Ask the branch for the account terms and available services.",
      },
      {
        question: "Is an overdraft granted when the account opens?",
        answer: "The bank assesses overdraft separately using its terms and the account's conduct.",
      },
      {
        question: "Does every account holder get the same insurance?",
        answer: "Check the bank's RuPay card conditions and applicable eligibility requirements for the insurance benefit.",
      },
    ],
  },
  "onorc-nfsa": {
    eligibilityChecks: [
      "Check that your existing card is covered under NFSA and that the required Aadhaar or member records are linked.",
      "Find a portability-enabled fair price shop at your destination and check how it verifies your card.",
    ],
    benefitDetails: "Portability lets you use the existing NFSA balance at another enabled shop. Check the transaction receipt and the remaining entitlement if the household collects its ration in more than one place.",
    followUp: "Keep the ration transaction receipt and ask the shop or state food department to check the remaining entitlement if only part is recorded. For an authentication problem, ask about the official local resolution route.",
    questions: [
      {
        question: "Can I apply for a new ration card through ONORC?",
        answer: "Apply through the state food department for a new card. ONORC uses an existing eligible card for portability.",
      },
      {
        question: "How much grain can I collect?",
        answer: "The entitlement depends on whether your recorded card category is Priority or Antyodaya. Check the state record for the household and any separate state benefit.",
      },
      {
        question: "What if the shop cannot authenticate my card?",
        answer: "Ask the fair price shop or state food department to check the card, member details and applicable authentication route.",
      },
    ],
  },
};
