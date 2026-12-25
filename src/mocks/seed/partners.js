const supplier = (id, code, name, contactName, city, paymentTerms, creditDays) => ({
  id,
  code,
  name,
  contactName,
  city,
  paymentTerms,
  creditDays,
  phone: '+92 300 0000000',
  email: `${code.toLowerCase().replace('sup-', '')}@supplier.example`
});

export const suppliers = [
  supplier('sup-textile', 'SUP-TEX', 'Lahore Textile Mills', 'Asif Raza', 'Lahore', 'Net 30', 30),
  supplier('sup-denim', 'SUP-DEN', 'Faisal Denim', 'Kamran Iqbal', 'Faisalabad', 'Net 30', 30),
  supplier('sup-trim', 'SUP-TRIM', 'Karachi Trims Co', 'Nadia Khan', 'Karachi', 'Net 15', 15),
  supplier('sup-pack', 'SUP-PACK', 'Pak Packaging', 'Imran Ali', 'Lahore', 'Net 7', 7)
];

const customer = (id, code, name, contactName, city, paymentTerms, creditDays) => ({
  id,
  code,
  name,
  contactName,
  city,
  paymentTerms,
  creditDays,
  phone: '+92 321 0000000',
  email: `${code.toLowerCase().replace('cus-', '')}@customer.example`
});

export const customers = [
  customer(
    'cus-wholesale',
    'CUS-NWS',
    'Northern Wholesale',
    'Bilal Hussain',
    'Rawalpindi',
    'Net 30',
    30
  ),
  customer('cus-export', 'CUS-GAT', 'Gulf Apparel Trading', 'Omar Siddiqui', 'Dubai', 'Net 45', 45),
  customer('cus-ladies', 'CUS-RNG', 'Rang Ladies Wear', 'Sana Javed', 'Karachi', 'Net 15', 15),
  customer('cus-kids', 'CUS-LTC', 'Little Champs Stores', 'Hina Yousaf', 'Lahore', 'Net 30', 30),
  customer(
    'cus-uniform',
    'CUS-CUS',
    'City Uniform Supplies',
    'Tariq Mehmood',
    'Multan',
    'Net 21',
    21
  ),
  customer('cus-online', 'CUS-UBO', 'Urban Basics Online', 'Zain Abbas', 'Islamabad', 'Net 7', 7)
];
