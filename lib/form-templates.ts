import type { FormTemplate } from "./mock-db"

export const defaultFormTemplates: FormTemplate[] = [
  {
    id: "TPL-A1-HORMONAL",
    name: "Ficha 1 - Anamnese Completa + Módulo Hormonal",
    description: "Linha de base com investigação metabólica, dor, sono, emoções e módulo hormonal feminino.",
    fields: [
      // Identificação
      { id: "data_preenchimento", label: "Data de preenchimento", kind: "date", required: true, section: "Identificação" },
      { id: "idade", label: "Idade", kind: "number", required: true, section: "Identificação" },
      { id: "sexo", label: "Sexo", kind: "select", required: true, section: "Identificação", options: [
        { value: "feminino", label: "Feminino" },
        { value: "masculino", label: "Masculino" },
      ]},
      { id: "cidade_estado", label: "Cidade / Estado", kind: "text", section: "Identificação" },

      // Diagnósticos médicos
      { id: "diag_diabetes2", label: "Diabetes tipo 2", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_prediabetes", label: "Pré-diabetes / resistência insulínica", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_has", label: "Hipertensão arterial", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_dislipe", label: "Colesterol/triglicerídeos elevados", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_hipotireoidismo", label: "Hipotireoidismo / Hashimoto", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_sop_endo", label: "SOP / Endometriose", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_esteatose", label: "Esteatose hepática", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_ansiedade", label: "Ansiedade", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_depressao", label: "Depressão", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_nenhum", label: "Nenhum diagnóstico conhecido", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_tempo", label: "Tempo dos diagnósticos (descrever)", kind: "textarea", section: "Diagnósticos médicos" },

      // Investigação metabólica
      { id: "muita_fome_ao_acordar", label: "Acorda com muita fome?", kind: "select", section: "Metabólico", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "sono_pos_refeicao", label: "Sono/moleza após comer?", kind: "select", section: "Metabólico", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "dificuldade_emagrecer", label: "Dificuldade para emagrecer (0–10)", kind: "number", section: "Metabólico" },
      { id: "gordura_abdominal", label: "Acúmulo de gordura abdominal?", kind: "select", section: "Metabólico", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "circ_abdominal_cm", label: "Circunferência abdominal (cm)", kind: "number", section: "Metabólico" },
      { id: "tentou_emagrecer", label: "Já tentou emagrecer outras vezes?", kind: "select", section: "Metabólico", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "qtde_tentativas", label: "Quantas tentativas (1-2, 3-5, >5)", kind: "select", section: "Metabólico", options: [
        { value: "1-2", label: "1–2" },
        { value: "3-5", label: "3–5" },
        { value: "5+", label: ">5" },
      ]},

      // Pressão arterial
      { id: "diag_has_confirmado", label: "Possui diagnóstico de hipertensão?", kind: "select", section: "Pressão arterial", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "medicacao_pressao", label: "Usa medicamento para pressão?", kind: "select", section: "Pressão arterial", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "medicacao_pressao_quais", label: "Qual medicação para pressão", kind: "text", section: "Pressão arterial" },
      { id: "pa_sistolica", label: "Pressão sistólica (mmHg)", kind: "number", section: "Pressão arterial" },
      { id: "pa_diastolica", label: "Pressão diastólica (mmHg)", kind: "number", section: "Pressão arterial" },

      // Medicamentos
      { id: "medicamento_nome", label: "Medicamento (nome)", kind: "text", section: "Medicamentos" },
      { id: "medicamento_dose", label: "Dose", kind: "text", section: "Medicamentos" },
      { id: "medicamento_motivo", label: "Motivo do uso", kind: "textarea", section: "Medicamentos" },
      { id: "medicamento_tempo", label: "Há quanto tempo utiliza", kind: "text", section: "Medicamentos" },

      // Dor
      { id: "dor_cabeca", label: "Dor de cabeça (0-10, 0 se não)", kind: "number", section: "Dor" },
      { id: "dor_lombar", label: "Dor lombar (0-10)", kind: "number", section: "Dor" },
      { id: "dor_cervical", label: "Dor cervical/pescoço (0-10)", kind: "number", section: "Dor" },
      { id: "dor_joelho", label: "Dor no joelho (0-10)", kind: "number", section: "Dor" },
      { id: "dor_maos", label: "Dor nas mãos/punhos (0-10)", kind: "number", section: "Dor" },
      { id: "dor_quadril", label: "Dor no quadril (0-10)", kind: "number", section: "Dor" },
      { id: "dor_muscular", label: "Dor muscular generalizada (0-10)", kind: "number", section: "Dor" },
      { id: "dias_com_dor", label: "Dias com dor na semana", kind: "select", section: "Dor", options: [
        { value: "1", label: "1" },
        { value: "2-3", label: "2–3" },
        { value: "4-5", label: "4–5" },
        { value: "6-7", label: "6–7" },
      ]},
      { id: "dor_interfere_rotina", label: "Dor interfere na rotina?", kind: "select", section: "Dor", options: [
        { value: "nao", label: "Não" },
        { value: "pouco", label: "Um pouco" },
        { value: "muito", label: "Muito" },
      ]},
      { id: "dor_analgesico", label: "Usa medicamento para dor? Qual?", kind: "text", section: "Dor" },

      // Intestino
      { id: "evacuacoes_semana", label: "Evacuações/semana (0-7)", kind: "number", section: "Intestino" },
      { id: "fezes_ressecadas", label: "Fezes ressecadas?", kind: "select", section: "Intestino", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "esforco_para_evacuar", label: "Esforço para evacuar?", kind: "select", section: "Intestino", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "gases_inchaco", label: "Gases / inchaço abdominal (0-10)", kind: "number", section: "Intestino" },
      { id: "intestino_piora_estresse", label: "Piora com estresse?", kind: "select", section: "Intestino", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},

      // Sono
      { id: "hora_dorme", label: "Horário que dorme", kind: "text", section: "Sono" },
      { id: "hora_acorda", label: "Horário que acorda", kind: "text", section: "Sono" },
      { id: "qualidade_sono", label: "Qualidade do sono (0-10)", kind: "number", section: "Sono" },
      { id: "acorda_noite", label: "Acorda durante a noite?", kind: "select", section: "Sono", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "acorda_noite_vezes", label: "Quantas vezes acorda", kind: "number", section: "Sono" },
      { id: "usa_algo_para_dormir", label: "Usa algo para dormir? O quê", kind: "text", section: "Sono" },

      // Emoções e comportamento alimentar
      { id: "ansiedade", label: "Ansiedade (0-10)", kind: "number", section: "Emoções e alimentação" },
      { id: "compulsao_doces", label: "Compulsão por doces (0-10)", kind: "number", section: "Emoções e alimentação" },
      { id: "tristeza", label: "Tristeza/desânimo (0-10)", kind: "number", section: "Emoções e alimentação" },
      { id: "come_por_emocao", label: "Come por emoção?", kind: "select", section: "Emoções e alimentação", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "gatilhos_emocionais", label: "Gatilhos emocionais (ansiedade, estresse, tristeza, raiva, vazio)", kind: "textarea", section: "Emoções e alimentação" },

      // Módulo Hormonal Feminino
      { id: "menstrua", label: "Menstrua?", kind: "select", section: "Módulo Hormonal", options: [
        { value: "sim", label: "Sim" },
        { value: "nao", label: "Não" },
      ]},
      { id: "ciclo_regular", label: "Ciclo regular?", kind: "select", section: "Módulo Hormonal", options: [
        { value: "sim", label: "Sim" },
        { value: "nao", label: "Não" },
      ]},
      { id: "tpm_importante", label: "TPM importante?", kind: "select", section: "Módulo Hormonal", options: [
        { value: "sim", label: "Sim" },
        { value: "nao", label: "Não" },
      ]},
      { id: "fluxo_intenso", label: "Fluxo intenso?", kind: "select", section: "Módulo Hormonal", options: [
        { value: "sim", label: "Sim" },
        { value: "nao", label: "Não" },
      ]},
      { id: "colica_intensa", label: "Cólica intensa?", kind: "select", section: "Módulo Hormonal", options: [
        { value: "sim", label: "Sim" },
        { value: "nao", label: "Não" },
      ]},
      { id: "sintomas_hormonais", label: "Sintomas hormonais (queda cabelo, acne, inchaço, libido, humor, sono, ondas de calor, ressecamento)", kind: "textarea", section: "Módulo Hormonal" },
      { id: "diagnosticos_hormonais", label: "Diagnósticos hormonais (SOP, Endometriose, Hipotireoidismo, Perimenopausa, Nenhum)", kind: "textarea", section: "Módulo Hormonal" },
      { id: "uso_anticoncepcional", label: "Anticoncepcional?", kind: "select", section: "Módulo Hormonal", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "reposicao_hormonal", label: "Reposição hormonal?", kind: "select", section: "Módulo Hormonal", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},

      // Pele, cabelo e unhas
      { id: "queda_cabelo", label: "Queda de cabelo (0-10)", kind: "number", section: "Pele/Cabelo/Unhas" },
      { id: "unhas_fracas", label: "Unhas fracas?", kind: "select", section: "Pele/Cabelo/Unhas", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "pele_ressecada", label: "Pele ressecada?", kind: "select", section: "Pele/Cabelo/Unhas", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},

      // Módulo Saúde Bucal / Microbiota Oral
      { id: "carie_ativa", label: "Cárie dentária ativa", kind: "select", section: "Saúde Bucal", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "gengivite", label: "Gengivite (sangramento gengival)", kind: "select", section: "Saúde Bucal", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "periodontite", label: "Periodontite diagnosticada", kind: "select", section: "Saúde Bucal", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "sensibilidade_dental", label: "Sensibilidade gengival ou dental", kind: "select", section: "Saúde Bucal", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "mau_halito", label: "Mau hálito frequente", kind: "select", section: "Saúde Bucal", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "sintomas_orais", label: "Sintomas associados (sangramento, inchaço, retração, placa, nenhum)", kind: "textarea", section: "Saúde Bucal" },
      { id: "escovacao_diaria", label: "Escovação diária", kind: "select", section: "Saúde Bucal", options: [
        { value: "1x", label: "1x" },
        { value: "2x", label: "2x" },
        { value: "3+", label: "3x ou mais" },
      ]},
      { id: "uso_fio_dental", label: "Uso de fio dental", kind: "select", section: "Saúde Bucal", options: [
        { value: "diario", label: "Diário" },
        { value: "as_vezes", label: "Às vezes" },
        { value: "nao", label: "Não usa" },
      ]},
      { id: "uso_enxaguante", label: "Uso de enxaguante bucal", kind: "select", section: "Saúde Bucal", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "acompanhamento_odontologico", label: "Faz acompanhamento odontológico regular?", kind: "select", section: "Saúde Bucal", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "ultima_consulta_odontologica", label: "Última consulta odontológica (aprox.)", kind: "text", section: "Saúde Bucal" },

      { id: "observacao_final", label: "Observação final", kind: "textarea", section: "Observações" },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "TPL-A1-INICIAL",
    name: "Ficha 1 - Anamnese Inicial Completa",
    description: "Linha de base aplicada uma única vez para comparação com a Semana 12.",
    fields: [
      { id: "data_preenchimento", label: "Data de preenchimento", kind: "date", required: true, section: "Identificação" },
      { id: "idade", label: "Idade", kind: "number", required: true, section: "Identificação" },
      { id: "sexo", label: "Sexo", kind: "select", required: true, section: "Identificação", options: [
        { value: "feminino", label: "Feminino" },
        { value: "masculino", label: "Masculino" },
      ]},
      { id: "cidade_estado", label: "Cidade / Estado", kind: "text", section: "Identificação" },

      { id: "diag_diabetes2", label: "Diabetes tipo 2", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_prediabetes", label: "Pré-diabetes / resistência insulínica", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_has", label: "Hipertensão arterial", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_dislipe", label: "Colesterol/triglicerídeos elevados", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_hipotireoidismo", label: "Hipotireoidismo / Hashimoto", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_sop_endo", label: "SOP / Endometriose", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_esteatose", label: "Esteatose hepática", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_ansiedade", label: "Ansiedade", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_depressao", label: "Depressão", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_nenhum", label: "Nenhum diagnóstico conhecido", kind: "checkbox", section: "Diagnósticos médicos" },
      { id: "diag_tempo", label: "Tempo dos diagnósticos (descrever)", kind: "textarea", section: "Diagnósticos médicos" },

      { id: "muita_fome_ao_acordar", label: "Acorda com muita fome?", kind: "select", section: "Metabólico", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "sono_pos_refeicao", label: "Sono/moleza após comer?", kind: "select", section: "Metabólico", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "dificuldade_emagrecer", label: "Dificuldade para emagrecer (0–10)", kind: "number", section: "Metabólico" },
      { id: "gordura_abdominal", label: "Acúmulo de gordura abdominal?", kind: "select", section: "Metabólico", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "circ_abdominal_cm", label: "Circunferência abdominal (cm)", kind: "number", section: "Metabólico" },
      { id: "tentou_emagrecer", label: "Já tentou emagrecer outras vezes?", kind: "select", section: "Metabólico", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "qtde_tentativas", label: "Quantas tentativas (1-2, 3-5, >5)", kind: "select", section: "Metabólico", options: [
        { value: "1-2", label: "1–2" },
        { value: "3-5", label: "3–5" },
        { value: "5+", label: ">5" },
      ]},

      { id: "diagnostico_hipertensao", label: "Possui diagnóstico de hipertensão?", kind: "select", section: "Pressão arterial", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "medicacao_pressao", label: "Usa medicamento para pressão? Qual?", kind: "text", section: "Pressão arterial" },
      { id: "pa_sistolica", label: "Pressão sistólica (mmHg)", kind: "number", section: "Pressão arterial" },
      { id: "pa_diastolica", label: "Pressão diastólica (mmHg)", kind: "number", section: "Pressão arterial" },

      { id: "medicamento_nome", label: "Medicamento (nome)", kind: "text", section: "Medicamentos" },
      { id: "medicamento_dose", label: "Dose", kind: "text", section: "Medicamentos" },
      { id: "medicamento_motivo", label: "Motivo do uso", kind: "textarea", section: "Medicamentos" },
      { id: "medicamento_tempo", label: "Há quanto tempo utiliza", kind: "text", section: "Medicamentos" },

      { id: "dor_cabeca", label: "Dor de cabeça (0-10, 0 se não)", kind: "number", section: "Dor" },
      { id: "dor_lombar", label: "Dor lombar (0-10)", kind: "number", section: "Dor" },
      { id: "dor_cervical", label: "Dor cervical/pescoço (0-10)", kind: "number", section: "Dor" },
      { id: "dor_joelho", label: "Dor no joelho (0-10)", kind: "number", section: "Dor" },
      { id: "dor_maos", label: "Dor nas mãos/punhos (0-10)", kind: "number", section: "Dor" },
      { id: "dor_quadril", label: "Dor no quadril (0-10)", kind: "number", section: "Dor" },
      { id: "dor_muscular", label: "Dor muscular generalizada (0-10)", kind: "number", section: "Dor" },
      { id: "dias_com_dor", label: "Dias com dor na semana", kind: "select", section: "Dor", options: [
        { value: "1", label: "1" },
        { value: "2-3", label: "2–3" },
        { value: "4-5", label: "4–5" },
        { value: "6-7", label: "6–7" },
      ]},
      { id: "dor_interfere_rotina", label: "Dor interfere na rotina?", kind: "select", section: "Dor", options: [
        { value: "nao", label: "Não" },
        { value: "pouco", label: "Um pouco" },
        { value: "muito", label: "Muito" },
      ]},
      { id: "dor_analgesico", label: "Usa medicamento para dor? Qual?", kind: "text", section: "Dor" },

      { id: "evacuacoes_semana", label: "Evacuações/semana (0-7)", kind: "number", section: "Intestino" },
      { id: "fezes_ressecadas", label: "Fezes ressecadas?", kind: "select", section: "Intestino", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "esforco_para_evacuar", label: "Esforço para evacuar?", kind: "select", section: "Intestino", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "gases_inchaco", label: "Gases / inchaço abdominal (0-10)", kind: "number", section: "Intestino" },
      { id: "intestino_piora_estresse", label: "Piora com estresse?", kind: "select", section: "Intestino", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},

      { id: "hora_dorme", label: "Horário que dorme", kind: "text", section: "Sono" },
      { id: "hora_acorda", label: "Horário que acorda", kind: "text", section: "Sono" },
      { id: "qualidade_sono", label: "Qualidade do sono (0-10)", kind: "number", section: "Sono" },
      { id: "acorda_noite", label: "Acorda durante a noite?", kind: "select", section: "Sono", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "acorda_noite_vezes", label: "Quantas vezes acorda", kind: "number", section: "Sono" },
      { id: "usa_algo_para_dormir", label: "Usa algo para dormir? O quê", kind: "text", section: "Sono" },

      { id: "ansiedade", label: "Ansiedade (0-10)", kind: "number", section: "Emoções e alimentação" },
      { id: "compulsao_doces", label: "Compulsão por doces (0-10)", kind: "number", section: "Emoções e alimentação" },
      { id: "tristeza", label: "Tristeza/desânimo (0-10)", kind: "number", section: "Emoções e alimentação" },
      { id: "come_por_emocao", label: "Come por emoção?", kind: "select", section: "Emoções e alimentação", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "gatilhos_emocionais", label: "Emoções gatilho (ansiedade, estresse, tristeza, raiva, vazio)", kind: "textarea", section: "Emoções e alimentação" },

      { id: "queda_cabelo", label: "Queda de cabelo (0-10)", kind: "number", section: "Pele/Cabelo/Unhas" },
      { id: "unhas_fracas", label: "Unhas fracas?", kind: "select", section: "Pele/Cabelo/Unhas", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "pele_ressecada", label: "Pele ressecada?", kind: "select", section: "Pele/Cabelo/Unhas", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},

      // Módulo Saúde Bucal / Microbiota Oral
      { id: "carie_ativa", label: "Cárie dentária ativa", kind: "select", section: "Saúde Bucal", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "gengivite", label: "Gengivite (sangramento gengival)", kind: "select", section: "Saúde Bucal", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "periodontite", label: "Periodontite diagnosticada", kind: "select", section: "Saúde Bucal", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "sensibilidade_dental", label: "Sensibilidade gengival ou dental", kind: "select", section: "Saúde Bucal", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "mau_halito", label: "Mau hálito frequente", kind: "select", section: "Saúde Bucal", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "sintomas_orais", label: "Sintomas associados (sangramento, inchaço, retração, placa, nenhum)", kind: "textarea", section: "Saúde Bucal" },
      { id: "escovacao_diaria", label: "Escovação diária", kind: "select", section: "Saúde Bucal", options: [
        { value: "1x", label: "1x" },
        { value: "2x", label: "2x" },
        { value: "3+", label: "3x ou mais" },
      ]},
      { id: "uso_fio_dental", label: "Uso de fio dental", kind: "select", section: "Saúde Bucal", options: [
        { value: "diario", label: "Diário" },
        { value: "as_vezes", label: "Às vezes" },
        { value: "nao", label: "Não usa" },
      ]},
      { id: "uso_enxaguante", label: "Uso de enxaguante bucal", kind: "select", section: "Saúde Bucal", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "acompanhamento_odontologico", label: "Faz acompanhamento odontológico regular?", kind: "select", section: "Saúde Bucal", options: [
        { value: "nao", label: "Não" },
        { value: "sim", label: "Sim" },
      ]},
      { id: "ultima_consulta_odontologica", label: "Última consulta odontológica (aprox.)", kind: "text", section: "Saúde Bucal" },

      { id: "observacao_importante", label: "Observação importante", kind: "textarea", section: "Observações" },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "TPL-WEEKLY",
    name: "Ficha Semanal + Bloco de Adesão",
    description: "Aplicar semanalmente (1 a 12) com bloco adicional de aderência às orientações.",
    fields: [
      { id: "data_preenchimento", label: "Data de preenchimento", kind: "date", required: true, section: "Identificação" },
      { id: "semana", label: "Semana (1-12)", kind: "number", required: true, section: "Identificação" },

      // Bloco de adesão
      { id: "adesao_geral", label: "Aderência geral às orientações", kind: "select", section: "Aderência", options: [
        { value: "maior_parte", label: "Segui na maior parte do tempo" },
        { value: "parcial", label: "Segui parcialmente" },
        { value: "nao", label: "Não consegui seguir" },
      ]},
      { id: "adesao_alimentacao", label: "Aderência à alimentação orientada", kind: "select", section: "Aderência", options: [
        { value: "conforme", label: "Segui conforme orientado" },
        { value: "parcial", label: "Segui parcialmente" },
        { value: "nao", label: "Não consegui seguir" },
      ]},
      { id: "adesao_suplementacao", label: "Aderência à suplementação", kind: "select", section: "Aderência", options: [
        { value: "conforme", label: "Tomei conforme orientado" },
        { value: "parcial", label: "Tomei parcialmente" },
        { value: "nao", label: "Não tomei" },
      ]},
      { id: "adesao_autocuidado", label: "Aderência à rotina de autocuidado", kind: "select", section: "Aderência", options: [
        { value: "conforme", label: "Segui conforme orientado" },
        { value: "parcial", label: "Segui parcialmente" },
        { value: "nao", label: "Não consegui seguir" },
      ]},
      { id: "dificuldades_semana", label: "Dificuldades da semana (campo aberto)", kind: "textarea", section: "Aderência" },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "TPL-WEEKLY-UNICA",
    name: "Ficha Semanal Única (Coorte Contínua)",
    description:
      "Ficha única reutilizável nas semanas 1 a 12; cada preenchimento cria um novo registro com cálculo automático da semana.",
    fields: [
      { id: "data_preenchimento", label: "Data de preenchimento", kind: "date", required: true, section: "Identificação" },
      { id: "semana", label: "Semana do acompanhamento (1-12)", kind: "number", required: true, section: "Identificação" },
      { id: "peso", label: "Peso (kg, opcional)", kind: "number", section: "Clínico" },
      { id: "sintomas_clinicos", label: "Sintomas/achados clínicos da semana", kind: "textarea", section: "Clínico" },
      { id: "comportamento_alimentar", label: "Comportamento alimentar / aderência observada", kind: "textarea", section: "Comportamental" },
      { id: "atividade_fisica", label: "Atividade física / autocuidado", kind: "textarea", section: "Comportamental" },
      { id: "observacoes", label: "Observações gerais", kind: "textarea", section: "Observações" },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]
