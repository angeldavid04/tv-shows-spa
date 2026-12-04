import PeopleCard from "./PeopleCard.js";
import ErrorMessage from "./ErrorMessage.js";
import PeopleCardSkeleton from "./PeopleCardSkeleton.js";
import ajax from "../helpers/ajax.js";

const altImage =
  "https://static.tvmaze.com/images/no-img/no-img-portrait-text.png";

export default class ViewPeople extends HTMLElement {
  name = "people";

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();
    this.$container = this.shadowRoot.querySelector(".card-container");
    this.populateCards();
  }

  render() {
    this.shadowRoot.innerHTML = /* html */ `
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .card-container {
          padding-block: 2rem;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          grid-gap: 42px 12px;
          justify-items: center;
          width: min(100%, 90rem);
          padding-inline: 2rem;
          margin-inline: auto;
        }
      </style>
      <main>
        <section class="card-container">
          ${"<people-card-skeleton></people-card-skeleton>".repeat(8)}
        </section>
      </main>
    `;
  }

  async populateCards() {
    try {
      const people = await ajax("https://api.tvmaze.com/people");
      const cards = people.map(this.createCard).join("");
      this.$container.innerHTML = cards;
    } catch (err) {
      this.renderError();
    }
  }

  createCard(person) {
    return /* html */ `
      <people-card url="${person.url}">
        <img slot="img" src="${person.image?.original || altImage}" alt="${person.name}" loading="lazy">
        <h2 slot="title">${person.name}</h2>
      </people-card>
    `;
  }

  renderError() {
    this.$container.innerHTML = "";
    this.shadowRoot.innerHTML = /* html */ `
      <error-message></error-message>
    `;
  }
}

customElements.define("view-people", ViewPeople);
