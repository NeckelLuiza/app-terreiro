/** Mensagem curta no rodapé. Pode ser chamada de qualquer lugar; quem mostra é <Aviso />. */
type Ouvinte = (mensagem: string) => void;
let ouvinte: Ouvinte = () => {};

export const avisar = (mensagem: string) => ouvinte(mensagem);
export const aoAvisar = (novo: Ouvinte) => {
  ouvinte = novo;
};
