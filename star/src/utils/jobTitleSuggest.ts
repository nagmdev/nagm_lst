/**
 * A copy of Frontend src/utils/jobTitleSuggest.ts (the app), so a title picked
 * at sign-up is the same one the profile offers. Change both together.
 *
 * Job titles for the autocomplete in the profile (features #4): typing "Soft"
 * offers "Software Engineer", and abbreviations work too ("SWE", "PM", "QA").
 * Each title has its Arabic name, so an Arabic query finds it as well.
 */
export interface JobTitle { en: string; ar: string; aliases?: string[] }

export const JOB_TITLES: JobTitle[] = [
  // Software & engineering
  { en: 'Software Engineer', ar: 'مهندس برمجيات', aliases: ['SWE', 'SE', 'Software Developer', 'Programmer', 'مبرمج', 'مطور برمجيات'] },
  { en: 'Senior Software Engineer', ar: 'مهندس برمجيات أول', aliases: ['Senior SWE', 'Sr SWE', 'Sr. Software Engineer'] },
  { en: 'Junior Software Engineer', ar: 'مهندس برمجيات مبتدئ', aliases: ['Junior SWE', 'Jr SWE', 'Junior Developer'] },
  { en: 'Staff Software Engineer', ar: 'مهندس برمجيات رئيسي', aliases: ['Staff SWE'] },
  { en: 'Principal Engineer', ar: 'مهندس رئيسي أول' },
  { en: 'Frontend Developer', ar: 'مطور واجهات أمامية', aliases: ['FE', 'Front-end Developer', 'Front End Engineer', 'React Developer', 'Angular Developer', 'Vue Developer'] },
  { en: 'Backend Developer', ar: 'مطور واجهات خلفية', aliases: ['BE', 'Back-end Developer', 'Back End Engineer', 'Node.js Developer', 'Java Developer', 'Python Developer', '.NET Developer', 'PHP Developer', 'Laravel Developer', 'Go Developer'] },
  { en: 'Full Stack Developer', ar: 'مطور برمجيات متكامل', aliases: ['Fullstack', 'Full-stack Engineer', 'MERN Developer', 'MEAN Developer', 'فل ستاك'] },
  { en: 'Mobile Developer', ar: 'مطور تطبيقات جوال', aliases: ['Mobile Engineer', 'App Developer', 'مطور تطبيقات'] },
  { en: 'iOS Developer', ar: 'مطور iOS', aliases: ['Swift Developer', 'iOS Engineer'] },
  { en: 'Android Developer', ar: 'مطور أندرويد', aliases: ['Kotlin Developer', 'Android Engineer'] },
  { en: 'Flutter Developer', ar: 'مطور فلاتر', aliases: ['Dart Developer'] },
  { en: 'React Native Developer', ar: 'مطور React Native', aliases: ['RN Developer'] },
  { en: 'Web Developer', ar: 'مطور ويب', aliases: ['Web Designer and Developer', 'WordPress Developer'] },
  { en: 'Game Developer', ar: 'مطور ألعاب', aliases: ['Unity Developer', 'Unreal Developer'] },
  { en: 'Embedded Software Engineer', ar: 'مهندس أنظمة مدمجة', aliases: ['Embedded Engineer', 'Firmware Engineer', 'Embedded Systems'] },
  { en: 'DevOps Engineer', ar: 'مهندس DevOps', aliases: ['DevOps', 'Platform Engineer', 'Build and Release Engineer'] },
  { en: 'Site Reliability Engineer', ar: 'مهندس موثوقية المواقع', aliases: ['SRE'] },
  { en: 'Cloud Engineer', ar: 'مهندس حوسبة سحابية', aliases: ['AWS Engineer', 'Azure Engineer', 'GCP Engineer', 'Cloud Architect'] },
  { en: 'Solutions Architect', ar: 'مهندس حلول', aliases: ['SA', 'Software Architect', 'Technical Architect', 'Enterprise Architect'] },
  { en: 'QA Engineer', ar: 'مهندس ضمان الجودة', aliases: ['QA', 'Quality Assurance Engineer', 'Software Tester', 'Test Engineer', 'Tester', 'مختبر برمجيات'] },
  { en: 'QA Automation Engineer', ar: 'مهندس أتمتة الاختبارات', aliases: ['SDET', 'Automation Tester', 'Test Automation Engineer'] },
  { en: 'Security Engineer', ar: 'مهندس أمن معلومات', aliases: ['Cybersecurity Engineer', 'Information Security', 'InfoSec', 'Cyber Security', 'أمن سيبراني'] },
  { en: 'Penetration Tester', ar: 'مختبر اختراق', aliases: ['Pentester', 'Ethical Hacker', 'Red Team'] },
  { en: 'SOC Analyst', ar: 'محلل مركز العمليات الأمنية', aliases: ['Security Analyst', 'Security Operations'] },
  { en: 'Network Engineer', ar: 'مهندس شبكات', aliases: ['CCNA', 'Network Administrator', 'Networks'] },
  { en: 'System Administrator', ar: 'مسؤول أنظمة', aliases: ['SysAdmin', 'Systems Administrator', 'IT Administrator'] },
  { en: 'Database Administrator', ar: 'مسؤول قواعد بيانات', aliases: ['DBA', 'Database Engineer'] },
  { en: 'IT Support Specialist', ar: 'أخصائي دعم فني', aliases: ['Helpdesk', 'Help Desk', 'Technical Support', 'IT Support', 'دعم فني'] },
  { en: 'Engineering Manager', ar: 'مدير هندسة', aliases: ['EM', 'Software Engineering Manager', 'Development Manager'] },
  { en: 'Technical Lead', ar: 'قائد فريق تقني', aliases: ['Tech Lead', 'TL', 'Team Lead', 'Lead Developer', 'Lead Engineer'] },
  { en: 'Chief Technology Officer', ar: 'المدير التقني', aliases: ['CTO', 'Head of Engineering', 'VP Engineering', 'VP of Engineering'] },
  // Data & AI
  { en: 'Data Scientist', ar: 'عالم بيانات', aliases: ['DS'] },
  { en: 'Data Analyst', ar: 'محلل بيانات', aliases: ['DA', 'Reporting Analyst', 'Power BI Developer', 'Tableau Developer'] },
  { en: 'Data Engineer', ar: 'مهندس بيانات', aliases: ['DE', 'ETL Developer', 'Big Data Engineer'] },
  { en: 'Machine Learning Engineer', ar: 'مهندس تعلم آلي', aliases: ['ML Engineer', 'MLE', 'MLOps Engineer'] },
  { en: 'AI Engineer', ar: 'مهندس ذكاء اصطناعي', aliases: ['Artificial Intelligence Engineer', 'LLM Engineer', 'Generative AI Engineer', 'NLP Engineer', 'Computer Vision Engineer'] },
  { en: 'Business Intelligence Analyst', ar: 'محلل ذكاء أعمال', aliases: ['BI Analyst', 'BI Developer'] },
  // Product & design
  { en: 'Product Manager', ar: 'مدير منتج', aliases: ['PM', 'Product Owner', 'PO', 'APM', 'Associate Product Manager'] },
  { en: 'Senior Product Manager', ar: 'مدير منتج أول', aliases: ['Senior PM', 'Sr PM'] },
  { en: 'Project Manager', ar: 'مدير مشروع', aliases: ['PjM', 'PMP', 'Project Coordinator', 'Program Manager', 'منسق مشاريع'] },
  { en: 'Scrum Master', ar: 'سكرم ماستر', aliases: ['Agile Coach', 'Delivery Manager'] },
  { en: 'Business Analyst', ar: 'محلل أعمال', aliases: ['BA', 'Systems Analyst'] },
  { en: 'UX Designer', ar: 'مصمم تجربة المستخدم', aliases: ['UX', 'User Experience Designer', 'UX Researcher'] },
  { en: 'UI Designer', ar: 'مصمم واجهات المستخدم', aliases: ['UI', 'UI/UX Designer', 'UX/UI Designer', 'Product Designer', 'مصمم UI/UX'] },
  { en: 'Graphic Designer', ar: 'مصمم جرافيك', aliases: ['Visual Designer', 'Designer', 'مصمم'] },
  { en: 'Motion Graphics Designer', ar: 'مصمم موشن جرافيك', aliases: ['Motion Designer', 'Animator', 'Video Editor', 'مونتير'] },
  { en: 'Content Writer', ar: 'كاتب محتوى', aliases: ['Copywriter', 'Content Creator', 'Technical Writer', 'كاتب'] },
  { en: 'Translator', ar: 'مترجم', aliases: ['Interpreter', 'Localization Specialist'] },
  // Marketing & sales
  { en: 'Marketing Manager', ar: 'مدير تسويق', aliases: ['Head of Marketing', 'CMO', 'Brand Manager'] },
  { en: 'Digital Marketing Specialist', ar: 'أخصائي تسويق رقمي', aliases: ['Digital Marketer', 'Performance Marketing', 'Media Buyer', 'Online Marketing'] },
  { en: 'Social Media Specialist', ar: 'أخصائي سوشيال ميديا', aliases: ['Social Media Manager', 'Community Manager', 'Moderator'] },
  { en: 'SEO Specialist', ar: 'أخصائي تحسين محركات البحث', aliases: ['SEO', 'SEM Specialist', 'Search Marketing'] },
  { en: 'Growth Manager', ar: 'مدير نمو', aliases: ['Growth Hacker', 'Growth Marketing'] },
  { en: 'Sales Representative', ar: 'مندوب مبيعات', aliases: ['Sales Rep', 'Sales Executive', 'Salesman', 'Sales Agent', 'مبيعات'] },
  { en: 'Account Manager', ar: 'مدير حسابات', aliases: ['AM', 'Key Account Manager', 'KAM', 'Client Manager'] },
  { en: 'Business Development Manager', ar: 'مدير تطوير أعمال', aliases: ['BDM', 'Business Developer', 'BD', 'BDR', 'SDR', 'Sales Development Representative'] },
  { en: 'Sales Manager', ar: 'مدير مبيعات', aliases: ['Head of Sales', 'Sales Director', 'VP Sales'] },
  { en: 'Customer Success Manager', ar: 'مدير نجاح العملاء', aliases: ['CSM', 'Customer Success'] },
  { en: 'Customer Service Representative', ar: 'ممثل خدمة العملاء', aliases: ['CSR', 'Call Center Agent', 'Customer Support', 'Call Center', 'خدمة عملاء', 'كول سنتر'] },
  { en: 'Telesales Agent', ar: 'موظف مبيعات هاتفية', aliases: ['Telesales', 'Telemarketing'] },
  // Finance, HR, operations
  { en: 'Accountant', ar: 'محاسب', aliases: ['General Accountant', 'Staff Accountant', 'CPA', 'محاسب عام'] },
  { en: 'Senior Accountant', ar: 'محاسب أول' },
  { en: 'Financial Analyst', ar: 'محلل مالي', aliases: ['FA', 'FP&A Analyst', 'Investment Analyst', 'CFA'] },
  { en: 'Finance Manager', ar: 'مدير مالي', aliases: ['CFO', 'Chief Financial Officer', 'Financial Controller', 'Controller'] },
  { en: 'Auditor', ar: 'مراجع حسابات', aliases: ['Internal Auditor', 'External Auditor', 'Audit', 'مدقق حسابات'] },
  { en: 'Tax Specialist', ar: 'أخصائي ضرائب', aliases: ['Tax Accountant', 'Tax Consultant'] },
  { en: 'Treasury Specialist', ar: 'أخصائي خزينة', aliases: ['Treasurer', 'Treasury'] },
  { en: 'HR Specialist', ar: 'أخصائي موارد بشرية', aliases: ['HR', 'Human Resources', 'HR Generalist', 'Personnel', 'شؤون عاملين'] },
  { en: 'HR Manager', ar: 'مدير موارد بشرية', aliases: ['HRM', 'Head of HR', 'HR Business Partner', 'HRBP', 'CHRO', 'People Manager'] },
  { en: 'Recruiter', ar: 'مسؤول توظيف', aliases: ['Talent Acquisition', 'TA', 'Talent Acquisition Specialist', 'Technical Recruiter', 'Headhunter'] },
  { en: 'Payroll Specialist', ar: 'أخصائي رواتب', aliases: ['Payroll', 'Compensation and Benefits', 'C&B'] },
  { en: 'Training Specialist', ar: 'أخصائي تدريب', aliases: ['L&D', 'Learning and Development', 'Trainer', 'مدرب'] },
  { en: 'Operations Manager', ar: 'مدير عمليات', aliases: ['Ops Manager', 'COO', 'Head of Operations', 'Operations'] },
  { en: 'Supply Chain Specialist', ar: 'أخصائي سلاسل إمداد', aliases: ['Supply Chain', 'SCM', 'Logistics Specialist', 'Logistics', 'لوجستيات'] },
  { en: 'Procurement Specialist', ar: 'أخصائي مشتريات', aliases: ['Purchasing', 'Buyer', 'Procurement', 'مشتريات'] },
  { en: 'Warehouse Supervisor', ar: 'مشرف مخازن', aliases: ['Storekeeper', 'Warehouse', 'أمين مخزن', 'مخازن'] },
  { en: 'Administrative Assistant', ar: 'مساعد إداري', aliases: ['Admin Assistant', 'Office Administrator', 'Secretary', 'Receptionist', 'سكرتير', 'موظف استقبال'] },
  { en: 'Executive Assistant', ar: 'مساعد تنفيذي', aliases: ['EA', 'Personal Assistant', 'PA'] },
  { en: 'Office Manager', ar: 'مدير مكتب' },
  { en: 'Legal Counsel', ar: 'مستشار قانوني', aliases: ['Lawyer', 'Attorney', 'Legal Advisor', 'محامي'] },
  { en: 'Compliance Officer', ar: 'مسؤول امتثال', aliases: ['Compliance', 'AML Officer', 'Risk Analyst', 'Risk Manager'] },
  { en: 'Management Consultant', ar: 'استشاري إداري', aliases: ['Consultant', 'Strategy Consultant', 'Business Consultant'] },
  { en: 'Chief Executive Officer', ar: 'الرئيس التنفيذي', aliases: ['CEO', 'Managing Director', 'MD', 'General Manager', 'GM', 'Founder', 'Co-Founder', 'مدير عام'] },
  // Engineering (non-software)
  { en: 'Civil Engineer', ar: 'مهندس مدني', aliases: ['Site Engineer', 'Structural Engineer', 'مهندس موقع'] },
  { en: 'Mechanical Engineer', ar: 'مهندس ميكانيكا', aliases: ['HVAC Engineer', 'Mechanical Design Engineer', 'مهندس ميكانيكي'] },
  { en: 'Electrical Engineer', ar: 'مهندس كهرباء', aliases: ['Electrical Power Engineer', 'مهندس كهربائي'] },
  { en: 'Electronics Engineer', ar: 'مهندس إلكترونيات', aliases: ['Communications Engineer', 'Telecom Engineer', 'مهندس اتصالات'] },
  { en: 'Architect', ar: 'مهندس معماري', aliases: ['Architectural Engineer', 'Interior Designer', 'مصمم داخلي'] },
  { en: 'Chemical Engineer', ar: 'مهندس كيميائي', aliases: ['Process Engineer'] },
  { en: 'Industrial Engineer', ar: 'مهندس صناعي', aliases: ['Production Engineer', 'Manufacturing Engineer', 'مهندس إنتاج'] },
  { en: 'Quality Control Engineer', ar: 'مهندس مراقبة الجودة', aliases: ['QC Engineer', 'QC', 'Quality Engineer', 'Quality Inspector'] },
  { en: 'Health and Safety Officer', ar: 'مسؤول السلامة والصحة المهنية', aliases: ['HSE Officer', 'HSE', 'Safety Officer', 'OSHA'] },
  { en: 'Maintenance Engineer', ar: 'مهندس صيانة', aliases: ['Maintenance Technician', 'فني صيانة'] },
  { en: 'Planning Engineer', ar: 'مهندس تخطيط', aliases: ['Planner', 'Primavera'] },
  { en: 'Petroleum Engineer', ar: 'مهندس بترول', aliases: ['Oil and Gas Engineer', 'Drilling Engineer'] },
  // Health, education, hospitality
  { en: 'Doctor', ar: 'طبيب', aliases: ['Physician', 'General Practitioner', 'GP', 'Medical Doctor', 'دكتور'] },
  { en: 'Nurse', ar: 'ممرض', aliases: ['Registered Nurse', 'RN', 'ممرضة', 'تمريض'] },
  { en: 'Pharmacist', ar: 'صيدلي', aliases: ['Clinical Pharmacist', 'Pharmacy'] },
  { en: 'Medical Representative', ar: 'مندوب دعاية طبية', aliases: ['Med Rep', 'Medical Rep', 'Medical Sales'] },
  { en: 'Dentist', ar: 'طبيب أسنان', aliases: ['Dental'] },
  { en: 'Physiotherapist', ar: 'أخصائي علاج طبيعي', aliases: ['Physical Therapist', 'PT'] },
  { en: 'Lab Technician', ar: 'فني مختبر', aliases: ['Laboratory Specialist', 'Lab Specialist', 'Chemist', 'كيميائي'] },
  { en: 'Teacher', ar: 'معلم', aliases: ['Instructor', 'Tutor', 'Lecturer', 'مدرس', 'معلمة'] },
  { en: 'Teaching Assistant', ar: 'معيد', aliases: ['TA', 'Academic'] },
  { en: 'Chef', ar: 'شيف', aliases: ['Cook', 'Sous Chef', 'طباخ'] },
  { en: 'Hotel Receptionist', ar: 'موظف استقبال فندق', aliases: ['Front Desk Agent', 'Front Office'] },
  { en: 'Driver', ar: 'سائق', aliases: ['Delivery Driver', 'Courier', 'مندوب توصيل'] },
  { en: 'Real Estate Agent', ar: 'وسيط عقاري', aliases: ['Property Consultant', 'Real Estate Sales', 'مبيعات عقارية'] },
  { en: 'Intern', ar: 'متدرب', aliases: ['Internship', 'Trainee', 'Graduate Trainee', 'تدريب'] },
  // More titles, so the list covers most jobs now that a title must be picked from it.
  { en: 'Blockchain Developer', ar: 'مطور بلوك تشين', aliases: ['Web3 Developer', 'Smart Contract Developer'] },
  { en: 'Salesforce Developer', ar: 'مطور Salesforce', aliases: ['Salesforce Administrator', 'CRM Developer'] },
  { en: 'ERP Consultant', ar: 'استشاري أنظمة ERP', aliases: ['SAP Consultant', 'Oracle Consultant', 'Odoo Consultant', 'Odoo Developer', 'Dynamics Consultant', 'SAP'] },
  { en: 'Data Architect', ar: 'مهندس بنية البيانات', aliases: ['Data Modeler'] },
  { en: 'IT Manager', ar: 'مدير تقنية المعلومات', aliases: ['Head of IT', 'IT Director', 'CIO', 'Chief Information Officer'] },
  { en: 'IT Project Manager', ar: 'مدير مشاريع تقنية المعلومات', aliases: ['Technical Project Manager', 'Software Project Manager'] },
  { en: 'Technical Support Engineer', ar: 'مهندس دعم فني', aliases: ['Support Engineer', 'Application Support'] },
  { en: 'Product Analyst', ar: 'محلل منتجات', aliases: ['Product Data Analyst'] },
  { en: 'Information Security Manager', ar: 'مدير أمن المعلومات', aliases: ['CISO', 'Head of Security', 'Security Manager'] },
  { en: 'GRC Specialist', ar: 'أخصائي الحوكمة والمخاطر والامتثال', aliases: ['GRC', 'Governance Risk and Compliance', 'IT Auditor'] },
  { en: 'Digital Transformation Manager', ar: 'مدير التحول الرقمي', aliases: ['Digital Transformation'] },
  { en: 'Data Entry Clerk', ar: 'مدخل بيانات', aliases: ['Data Entry', 'إدخال بيانات'] },
  { en: 'Computer Technician', ar: 'فني حاسب آلي', aliases: ['Hardware Technician', 'فني كمبيوتر'] },
  { en: 'Statistician', ar: 'إحصائي', aliases: ['Biostatistician', 'Statistics'] },
  { en: 'Research Analyst', ar: 'محلل أبحاث', aliases: ['Market Research Analyst', 'Market Researcher'] },
  { en: 'Marketing Specialist', ar: 'أخصائي تسويق', aliases: ['Marketing Executive', 'Marketing Coordinator', 'Marketing Officer', 'تسويق'] },
  { en: 'Content Manager', ar: 'مدير محتوى', aliases: ['Content Strategist', 'Editor in Chief', 'Content Lead'] },
  { en: 'Public Relations Specialist', ar: 'أخصائي علاقات عامة', aliases: ['PR', 'PR Specialist', 'Communications Specialist', 'Corporate Communications', 'علاقات عامة'] },
  { en: 'Event Coordinator', ar: 'منسق فعاليات', aliases: ['Event Planner', 'Events Manager', 'Event Manager'] },
  { en: 'Photographer', ar: 'مصور', aliases: ['Videographer', 'Cameraman', 'مصور فوتوغرافي'] },
  { en: 'Video Editor', ar: 'محرر فيديو', aliases: ['Video Producer', 'Montage', 'Film Editor'] },
  { en: 'Journalist', ar: 'صحفي', aliases: ['Reporter', 'Editor', 'News Editor', 'محرر صحفي'] },
  { en: 'Illustrator', ar: 'رسام', aliases: ['Digital Illustrator', 'Concept Artist', 'رسام رقمي'] },
  { en: '3D Artist', ar: 'فنان ثلاثي الأبعاد', aliases: ['3D Designer', '3D Modeler', '3D Animator'] },
  { en: 'E-commerce Specialist', ar: 'أخصائي تجارة إلكترونية', aliases: ['E-commerce Manager', 'Ecommerce', 'Marketplace Specialist', 'تجارة إلكترونية'] },
  { en: 'Email Marketing Specialist', ar: 'أخصائي تسويق بالبريد الإلكتروني', aliases: ['CRM Specialist', 'Email Marketing', 'CRM Marketing'] },
  { en: 'Sales Engineer', ar: 'مهندس مبيعات', aliases: ['Pre-sales Engineer', 'Presales', 'Technical Sales'] },
  { en: 'Retail Sales Associate', ar: 'موظف مبيعات تجزئة', aliases: ['Sales Associate', 'Shop Assistant', 'Sales Consultant', 'بائع'] },
  { en: 'Store Manager', ar: 'مدير متجر', aliases: ['Showroom Manager', 'Shop Manager', 'Retail Manager'] },
  { en: 'Branch Manager', ar: 'مدير فرع', aliases: ['Bank Branch Manager'] },
  { en: 'Cashier', ar: 'كاشير', aliases: ['أمين صندوق', 'Cash Officer'] },
  { en: 'Merchandiser', ar: 'منسق عرض بضائع', aliases: ['Visual Merchandiser', 'Merchandising', 'ميرشندايزر'] },
  { en: 'Insurance Agent', ar: 'وكيل تأمين', aliases: ['Insurance Sales', 'Insurance Advisor', 'Insurance Specialist', 'تأمين'] },
  { en: 'Call Center Supervisor', ar: 'مشرف مركز اتصال', aliases: ['Call Center Team Leader', 'Contact Center Supervisor'] },
  { en: 'Customer Service Manager', ar: 'مدير خدمة العملاء', aliases: ['Customer Care Manager', 'Head of Customer Service'] },
  { en: 'Customer Experience Specialist', ar: 'أخصائي تجربة العملاء', aliases: ['CX', 'Customer Experience'] },
  { en: 'Bank Teller', ar: 'صراف بنك', aliases: ['Teller', 'صراف'] },
  { en: 'Relationship Manager', ar: 'مدير علاقات العملاء', aliases: ['RM', 'Personal Banker', 'Relationship Officer'] },
  { en: 'Credit Analyst', ar: 'محلل ائتمان', aliases: ['Credit Officer', 'Loan Officer', 'ائتمان'] },
  { en: 'Investment Banker', ar: 'مصرفي استثمار', aliases: ['Investment Banking', 'Corporate Finance'] },
  { en: 'Actuary', ar: 'خبير اكتواري', aliases: ['Actuarial Analyst'] },
  { en: 'Accounts Payable Accountant', ar: 'محاسب حسابات دائنة', aliases: ['AP Accountant', 'Accounts Payable'] },
  { en: 'Accounts Receivable Accountant', ar: 'محاسب حسابات مدينة', aliases: ['AR Accountant', 'Accounts Receivable', 'Collector', 'محصل'] },
  { en: 'Cost Accountant', ar: 'محاسب تكاليف', aliases: ['Costing Accountant', 'Costing'] },
  { en: 'Chief Accountant', ar: 'رئيس حسابات', aliases: ['Head of Accounting', 'Accounting Manager', 'Accounting Supervisor'] },
  { en: 'Financial Advisor', ar: 'مستشار مالي', aliases: ['Wealth Manager', 'Financial Planner', 'Financial Consultant'] },
  { en: 'Government Relations Officer', ar: 'مسؤول علاقات حكومية', aliases: ['GRO', 'PRO', 'Public Relations Officer', 'معقب'] },
  { en: 'Document Controller', ar: 'مراقب وثائق', aliases: ['Document Control', 'Archivist', 'أرشيف'] },
  { en: 'Facility Manager', ar: 'مدير مرافق', aliases: ['Facilities Manager', 'Property Manager', 'Building Manager'] },
  { en: 'Security Guard', ar: 'حارس أمن', aliases: ['Security Officer', 'Security Supervisor', 'فرد أمن'] },
  { en: 'Customs Broker', ar: 'مخلص جمركي', aliases: ['Customs Clearance', 'تخليص جمركي'] },
  { en: 'Shipping Coordinator', ar: 'منسق شحن', aliases: ['Freight Forwarder', 'Shipping', 'Import Export', 'استيراد وتصدير'] },
  { en: 'Fleet Manager', ar: 'مدير أسطول', aliases: ['Fleet Supervisor', 'Transport Manager'] },
  { en: 'Inventory Controller', ar: 'مراقب مخزون', aliases: ['Inventory', 'Stock Controller', 'Inventory Specialist'] },
  { en: 'Production Supervisor', ar: 'مشرف إنتاج', aliases: ['Shift Supervisor', 'Production Manager', 'Plant Manager', 'Factory Manager'] },
  { en: 'Machine Operator', ar: 'مشغل آلات', aliases: ['Operator', 'CNC Operator', 'Production Operator'] },
  { en: 'Electrician', ar: 'كهربائي', aliases: ['فني كهرباء', 'Electrical Technician'] },
  { en: 'Plumber', ar: 'سباك', aliases: ['Plumbing', 'سباكة'] },
  { en: 'Carpenter', ar: 'نجار', aliases: ['Joiner', 'نجارة'] },
  { en: 'Welder', ar: 'لحام', aliases: ['Welding', 'Fabricator'] },
  { en: 'HVAC Technician', ar: 'فني تكييف', aliases: ['AC Technician', 'Refrigeration Technician', 'تبريد وتكييف'] },
  { en: 'Mechanic', ar: 'ميكانيكي', aliases: ['Auto Mechanic', 'Car Mechanic', 'فني سيارات'] },
  { en: 'Surveyor', ar: 'مساح', aliases: ['Land Surveyor', 'Survey Engineer', 'مساحة'] },
  { en: 'Quantity Surveyor', ar: 'مهندس حصر كميات', aliases: ['QS', 'Cost Estimator', 'Estimator', 'حصر كميات'] },
  { en: 'Project Engineer', ar: 'مهندس مشروع', aliases: ['Projects Engineer'] },
  { en: 'Construction Manager', ar: 'مدير إنشاءات', aliases: ['Site Manager', 'Construction Project Manager'] },
  { en: 'Draftsman', ar: 'رسام هندسي', aliases: ['AutoCAD Draftsman', 'CAD Designer', 'Revit Designer', 'Drafter'] },
  { en: 'Environmental Engineer', ar: 'مهندس بيئة', aliases: ['Environmental Specialist'] },
  { en: 'Biomedical Engineer', ar: 'مهندس طبي حيوي', aliases: ['Biomedical', 'Medical Equipment Engineer'] },
  { en: 'Mechatronics Engineer', ar: 'مهندس ميكاترونكس', aliases: ['Robotics Engineer', 'Automation Engineer', 'PLC Engineer', 'Control Engineer'] },
  { en: 'Aerospace Engineer', ar: 'مهندس طيران', aliases: ['Aeronautical Engineer', 'Aircraft Engineer', 'Aircraft Maintenance'] },
  { en: 'Renewable Energy Engineer', ar: 'مهندس طاقة متجددة', aliases: ['Solar Engineer', 'Energy Engineer'] },
  { en: 'Agricultural Engineer', ar: 'مهندس زراعي', aliases: ['Agronomist', 'Agriculture'] },
  { en: 'Geologist', ar: 'جيولوجي', aliases: ['Geophysicist'] },
  { en: 'Urban Planner', ar: 'مخطط عمراني', aliases: ['Town Planner', 'City Planner'] },
  { en: 'Pharmacy Assistant', ar: 'مساعد صيدلي', aliases: ['Pharmacy Technician'] },
  { en: 'Radiology Technician', ar: 'فني أشعة', aliases: ['Radiographer', 'X-ray Technician', 'Radiologist', 'أخصائي أشعة'] },
  { en: 'Nutritionist', ar: 'أخصائي تغذية', aliases: ['Dietitian', 'Clinical Nutritionist'] },
  { en: 'Psychologist', ar: 'أخصائي نفسي', aliases: ['Counselor', 'Therapist', 'Psychotherapist'] },
  { en: 'Veterinarian', ar: 'طبيب بيطري', aliases: ['Vet', 'Veterinary'] },
  { en: 'Paramedic', ar: 'مسعف', aliases: ['EMT', 'Emergency Medical Technician'] },
  { en: 'Healthcare Administrator', ar: 'إداري رعاية صحية', aliases: ['Hospital Administrator', 'Medical Secretary', 'Medical Receptionist', 'Medical Coder'] },
  { en: 'Surgeon', ar: 'جراح', aliases: ['General Surgeon'] },
  { en: 'Optometrist', ar: 'أخصائي بصريات', aliases: ['Optician'] },
  { en: 'Clinical Research Associate', ar: 'باحث سريري', aliases: ['CRA', 'Clinical Research', 'Clinical Trials'] },
  { en: 'Regulatory Affairs Specialist', ar: 'أخصائي شؤون تنظيمية', aliases: ['Regulatory Affairs', 'Registration Specialist'] },
  { en: 'Social Worker', ar: 'أخصائي اجتماعي', aliases: ['Case Worker', 'Social Services'] },
  { en: 'Caregiver', ar: 'مقدم رعاية', aliases: ['Nanny', 'Babysitter', 'Elderly Care', 'جليسة أطفال'] },
  { en: 'Kindergarten Teacher', ar: 'معلم رياض أطفال', aliases: ['Preschool Teacher', 'KG Teacher', 'معلمة رياض أطفال'] },
  { en: 'English Teacher', ar: 'معلم لغة إنجليزية', aliases: ['ESL Teacher', 'IELTS Instructor', 'English Instructor'] },
  { en: 'Arabic Teacher', ar: 'معلم لغة عربية', aliases: ['Arabic Instructor'] },
  { en: 'Math Teacher', ar: 'معلم رياضيات', aliases: ['Mathematics Teacher'] },
  { en: 'Science Teacher', ar: 'معلم علوم', aliases: ['Physics Teacher', 'Chemistry Teacher', 'Biology Teacher'] },
  { en: 'Quran Teacher', ar: 'معلم قرآن', aliases: ['Islamic Studies Teacher', 'محفظ قرآن'] },
  { en: 'Professor', ar: 'أستاذ جامعي', aliases: ['Assistant Professor', 'Associate Professor', 'University Lecturer'] },
  { en: 'School Principal', ar: 'مدير مدرسة', aliases: ['Principal', 'Head Teacher', 'Vice Principal'] },
  { en: 'Academic Coordinator', ar: 'منسق أكاديمي', aliases: ['Academic Advisor', 'Curriculum Coordinator'] },
  { en: 'Researcher', ar: 'باحث', aliases: ['Research Assistant', 'Research Scientist'] },
  { en: 'Librarian', ar: 'أمين مكتبة', aliases: ['Library Assistant'] },
  { en: 'Special Education Teacher', ar: 'معلم تربية خاصة', aliases: ['SEN Teacher', 'Shadow Teacher'] },
  { en: 'Instructional Designer', ar: 'مصمم تعليمي', aliases: ['E-learning Developer', 'E-learning Specialist'] },
  { en: 'Waiter', ar: 'نادل', aliases: ['Waitress', 'Server', 'ويتر'] },
  { en: 'Barista', ar: 'باريستا', aliases: ['Coffee Maker'] },
  { en: 'Restaurant Manager', ar: 'مدير مطعم', aliases: ['F&B Manager', 'Food and Beverage Manager', 'Restaurant Supervisor'] },
  { en: 'Hotel Manager', ar: 'مدير فندق', aliases: ['Front Office Manager', 'Guest Relations Manager', 'Hospitality Manager'] },
  { en: 'Housekeeping Supervisor', ar: 'مشرف خدمات الغرف', aliases: ['Housekeeping', 'Room Attendant', 'Housekeeper'] },
  { en: 'Travel Agent', ar: 'وكيل سفر', aliases: ['Travel Consultant', 'Ticketing Agent', 'Reservation Agent', 'حجوزات'] },
  { en: 'Tour Guide', ar: 'مرشد سياحي', aliases: ['Tour Leader'] },
  { en: 'Flight Attendant', ar: 'مضيف طيران', aliases: ['Cabin Crew', 'Air Host', 'مضيفة طيران'] },
  { en: 'Pilot', ar: 'طيار', aliases: ['First Officer', 'Captain Pilot'] },
  { en: 'Fitness Trainer', ar: 'مدرب لياقة بدنية', aliases: ['Personal Trainer', 'Gym Coach', 'Coach'] },
  { en: 'Beauty Specialist', ar: 'أخصائي تجميل', aliases: ['Beautician', 'Makeup Artist', 'Hairdresser', 'Barber', 'كوافير'] },
  { en: 'Baker', ar: 'خباز', aliases: ['Pastry Chef', 'حلواني'] },
  { en: 'Paralegal', ar: 'مساعد قانوني', aliases: ['Legal Assistant', 'Legal Secretary'] },
  { en: 'Contracts Manager', ar: 'مدير عقود', aliases: ['Contract Administrator', 'Contracts Specialist', 'Contracts Engineer'] },
  { en: 'Strategy Manager', ar: 'مدير استراتيجية', aliases: ['Strategy Analyst', 'Corporate Strategy', 'Strategic Planning'] },
  { en: 'Area Manager', ar: 'مدير منطقة', aliases: ['Regional Manager', 'District Manager'] },
  { en: 'Team Leader', ar: 'قائد فريق', aliases: ['Supervisor', 'مشرف', 'Team Supervisor'] },
  { en: 'Assistant Manager', ar: 'مساعد مدير', aliases: ['Deputy Manager'] },
  { en: 'Quality Manager', ar: 'مدير الجودة', aliases: ['QA Manager', 'Quality Assurance Manager', 'ISO Coordinator'] },
  { en: 'Procurement Manager', ar: 'مدير مشتريات', aliases: ['Purchasing Manager', 'Head of Procurement'] },
  { en: 'Supply Chain Manager', ar: 'مدير سلاسل الإمداد', aliases: ['Logistics Manager', 'Head of Supply Chain'] },
  { en: 'Warehouse Manager', ar: 'مدير مخازن', aliases: ['Distribution Center Manager'] },
  { en: 'Administration Manager', ar: 'مدير شؤون إدارية', aliases: ['Admin Manager', 'Administrative Manager'] },
  { en: 'Fresh Graduate', ar: 'حديث التخرج', aliases: ['Graduate', 'Student', 'خريج', 'طالب'] },
];

const fold = (s: string) => s
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[ً-ٰٟ]/g, '') // Arabic diacritics
  .replace(/[أإآٱ]/g, 'ا')
  .replace(/ى/g, 'ي')
  .replace(/ة/g, 'ه')
  .replace(/[^\p{L}\p{N}+#.&/ ]+/gu, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const isArabic = (s: string) => /[؀-ۿ]/.test(s);

/** How well one name matches: whole name, a word start, or anywhere; lower is better. */
const rank = (name: string, q: string): number => {
  const n = fold(name);
  if (!n || !q) return -1;
  if (n === q) return 0;
  if (n.startsWith(q)) return 1;
  if (n.split(' ').some((w) => w.startsWith(q)) || n.includes(` ${q}`)) return 2;
  if (q.length >= 3 && n.includes(q)) return 3;
  return -1;
};

export type TitleLang = 'ar' | 'en';

/**
 * The titles that match what was typed, best first, named in `lang` (when not
 * given: Arabic for an Arabic query, English otherwise). An alias match ("SWE")
 * offers the full title ("Software Engineer").
 */
export const suggestJobTitles = (query: string, limit = 8, lang?: TitleLang): string[] => {
  const q = fold(query);
  if (!q) return [];
  const ar = lang ? lang === 'ar' : isArabic(query);
  const scored: { label: string; score: number; i: number }[] = [];
  JOB_TITLES.forEach((t, i) => {
    const names = [t.en, t.ar];
    let best = Math.min(...names.map((n) => rank(n, q)).filter((r) => r >= 0), Infinity);
    for (const a of t.aliases ?? []) {
      const r = rank(a, q);
      // An exact abbreviation ("PM") is as good as the title itself; a partial
      // alias comes after the titles that match directly.
      if (r >= 0) best = Math.min(best, r === 0 ? 0.5 : r + 1.5);
    }
    if (best !== Infinity) scored.push({ label: ar ? t.ar : t.en, score: best, i });
  });
  scored.sort((a, b) => a.score - b.score || a.i - b.i);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of scored) {
    if (seen.has(s.label)) continue;
    seen.add(s.label);
    out.push(s.label);
    if (out.length >= limit) break;
  }
  return out;
};

/** Every title, named in `lang`, in alphabetical order: the list to browse before typing. */
export const allJobTitles = (lang: TitleLang): string[] => {
  const names = JOB_TITLES.map((t) => (lang === 'ar' ? t.ar : t.en));
  return names.sort((a, b) => a.localeCompare(b, lang));
};

/** The catalog title whose English or Arabic name is `text` (spelling folded), if any. */
export const findJobTitle = (text: string | null | undefined): JobTitle | undefined => {
  const q = fold(text || '');
  if (!q) return undefined;
  return JOB_TITLES.find((t) => fold(t.en) === q || fold(t.ar) === q);
};
