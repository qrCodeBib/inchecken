window.BIB_ACTIONS = {
  categories: [
    {
      id: "hoboken",
      name: "Bib Hoboken",
      description: "Bibliotheekacties voor Hoboken",
      filters: [
        { id: "A", label: "A" },
        { id: "B", label: "B" },
        { id: "C", label: "C" }
      ],
      actions: [
        "1A01", "1A02", "1A03", "1A04", "1A05",
        "1A06", "1A07", "1A08", "1A09",
        "1B10", "1B11", "1B12", "1B13", "1B14", "1B15",
        "1B16", "1B17", "1B18", "1B19", "1B20",
        "C1", "C2"
      ].map(function (id) {
        return {
          id: id,
          filter: id.charAt(0) === "C" ? "C" : id.charAt(1),
          action: {
            type: "url",
            value: "https://bookaplace.be/check-in/15/" + encodeURIComponent(id)
          }
        };
      })
    },
    {
      id: "bist",
      name: "Bib Bist",
      description: "Bibliotheekacties voor Wilrijk Bist",
      filters: [
        { id: "0", label: "Gelijkvloers (0)" },
        { id: "1", label: "Verdiep (1)" }
      ],
      actions: [
        "G01", "G02", "G03", "G04", "G05", "G06",
        "G07", "G08", "G09", "G10", "G11", "G12",
        "G13", "G14", "G15", "G16", "G17",
        "V01", "V02", "V03", "V04", "V05", "V06",
        "V07", "V08", "V09", "V10", "V11", "V12",
        "V13", "V14", "V15", "V16", "V17", "V18",
        "V19", "V20", "V21", "V22"
      ].map(function (id) {
        return {
          id: id,
          filter: id.charAt(0) === "G" ? "0" : "1",
          action: {
            type: "url",
            value: "https://bookaplace.be/check-in/17/" + encodeURIComponent(id)
          }
        };
      })
    }
  ]
};
