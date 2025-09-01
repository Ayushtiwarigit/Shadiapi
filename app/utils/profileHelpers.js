function checkProfileIsFullfilled(profile) {
    const pd = profile.personalDetails || {};
  
    return Boolean(
      pd.firstName &&
      pd.lastName &&
      pd.dob &&
      profile.email &&
      profile.phoneNumber &&
      profile.gender &&
      profile.religion &&
      profile.community &&
      profile.livingCountry &&
      profile.height &&
      profile.education &&
      profile.profession &&
      profile.income &&
      profile.familyIncome &&
      profile.familyType &&
      profile.fatherOccupation &&
      profile.motherOccupation &&
      profile.siblings &&
      profile.profilePhoto &&
      Array.isArray(profile.lifestyle) && profile.lifestyle.length > 0 &&
      profile.birthTime &&
      profile.rashi
    );
  }
  
  module.exports = { checkProfileIsFullfilled };
  