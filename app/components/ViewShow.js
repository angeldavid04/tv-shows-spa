import ajax from "../helpers/ajax.js";
import SingleShowSkeleton from "./SingleShowSkeleton.js";
import { formatDate } from "../helpers/date.js";

export default class ViewShow extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.getShow();
    this.renderSkeleton();
    if (this.showData) {
      this.render();
    } else {
      this.renderSkeleton();
    }

    this.shadowRoot.addEventListener("click", (e) => {
      if (
        e.target.matches("details summary") &&
        !e.target.closest("details[open]")
      ) {
        const $details = this.shadowRoot.querySelectorAll("details");
        $details.forEach(($d) => {
          $d.removeAttribute("open");
        });
        e.target.scrollIntoView({
          behavior: "smooth"
        });
      }
    });
  }

  renderSkeleton() {
    this.shadowRoot.innerHTML = /* html */ `
      <single-show-skeleton></single-show-skeleton>
    `;
  }

  render() {
    this.shadowRoot.innerHTML = /* html */ `
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        :host {
          font-family: var(--ff-main);
          color: var(--clr-primary-text);
        }

        img {
          max-width: 100%;
          object-fit: contain;
        }

        h2 {
          font-family: var(--ff-header);
          margin-bottom: 1rem;
          color: var(--clr-secondary);
        }

        h3 {
          color: var(--clr-primary);
          margin-bottom: .5rem;
        }
        
        h4 {
          font-weight: 400;
          font-size: 1.125rem;
          color: var(--clr-primary);
          margin-bottom: .5rem;
        }

        p {
          line-height: 1.5;
        }
        
        .container {
          display: flex;
          gap: 2rem;
          margin-block: 2rem;
          margin-inline: auto;
          padding-block: 2rem;
          padding-inline: 2rem;
          width: min(100%, 90rem);
          height: calc(100dvh - 200px);
          background-color: #fff;
          min-height: 100%;
          
          & > * {
            flex: 1;
          }
        }

        .status-badge {
          color: #fff;
          display: inline-block;
          padding: .05rem .25rem;
          border-radius: 7px;
        }

        .status-badge.active {
          background-color: #8CD867;
        }

        .status-badge.ended {
          background-color: #4a454e;
        }

        .card {
          background-color: #fff;
          border: 1px solid #f1f1f1;
          padding-block: 0.75rem;
          padding-inline: 1.5rem;
          box-shadow: 0 0 6px 0 rgba(0, 0, 0, 0.02);
          border-radius: 8px;
        }

        .cover-img {
          width: 24rem;
        }

        .card.episodes {
          display: flex;
          flex-direction: column;
          gap: .5rem;
          overflow: auto;

          .episode {
            display: flex;
            width: 100%;
            box-shadow: 0 0 6px 0 rgba(0, 0, 0, 0.02), 0 2px 4px 0 rgba(0, 0, 0, 0.08);

            .content {
              display: flex;
              flex-direction: column;
              gap: .25rem;
              padding-inline: .5rem;
              padding-block: .5rem;

              div {
                font-size: 0.875rem;
                display: flex;
                justify-content: space-between;
                color: #445876;
                flex: 1;
              }
            }

            & > * {
              flex: 1;
            }
          }
        }

        .card-container {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .rating {
          display: flex;
          align-items: center;
          gap: .5rem;
          color: var(--clr-secondary-text);
          font-family: var(--ff-main);
        }

        .chips {
          margin-block-end: .5rem;
        }

        @media (width <= 42rem) {
          .container {
            margin-block-start: 1rem;
            flex-direction: column;
            height: fit-content;
          }

          .cover-img {
            max-width: 50%;
          }
        }
      </style>
      <div class="container">
        <div class="col">
          <h2>${this.showData.name}</h2>
          <img src="${this.showData.image.original}" alt="${this.showData.name}" class="cover-img">
        </div>
        <div class="card-container">
          <div class="card summary">
            <h3>Synopsis</h3>
            ${this.showData.summary}
          </div>
          <div class="card">
            <h3>About</h3>
            ${this.createChips()}
            <div class="rating">
              <img src="./app/assets/img/star-filled.png" alt="rating">
              <p>${this.showData.rating?.average ?? "?"}</p>
            </div>
          </div>
          <div class="card">
            <h3>More</h3>
            <p>Status: <span class="status-badge ${this.showData.ended ? "ended" : "active"}">${this.showData.status}</span></p>
            <p>${formatDate(this.showData.premiered)} - ${formatDate(this.showData.ended)}</p>
          </div>
        </div>
        <div class="card episodes">
          <h3>Episodes</h3>
          ${this.createSeasons()}
        </div>
      </div>  
    `;
  }

  createChips() {
    const $chips = this.showData.genres
      .map((genre) => {
        return /* html */ `
          <genre-chip genre="${genre}"></genre-chip>
        `;
      })
      .join("");

    return /* html */ `
      <div class="chips">
        ${$chips}
      </div>
    `;
  }

  createSeasons() {
    let $html = "";
    this.seasons.forEach((season, index) => {
      const isOpen = index + 1 === 1 ? "open" : "";
      $html += /* html */ `
        <details ${isOpen}>
          <summary>Season ${index + 1}</summary>
          ${this.createEpisodes(season)}
        </details>
      `;
    });

    return $html;
  }

  createEpisodes(episodes) {
    return episodes.reduce((html, episode) => {
      return (
        html +
        /* html */ `
          <article class="episode">
            <div class="img">
              <img src="${episode.image?.medium}" alt="">
            </div>
            <div class="content">
              <div>
                <p>${episode.season}x${episode.number}</p>
                <p>${formatDate(episode.airdate)}</p>
              </div>
              <h4>${episode.name}</h4>
            </div>
          </article>
        `
      );
    }, "");
  }

  get seasons() {
    const seasons = [[]];
    let current = 1;

    const episodes = this.showData._embedded.episodes;

    episodes.forEach((episode) => {
      if (current !== episode.season) {
        seasons.push([]);
        current = episode.season;
      }

      seasons[current - 1].push(episode);
    });

    return seasons;
  }

  get showId() {
    return location.hash.split("/").at(-1);
  }

  async getShow() {
    this.showData = await ajax(
      `https://api.tvmaze.com/shows/${this.showId}?embed=episodes`
    );
    this.render();
    console.log(this.showData);
  }
}

customElements.define("view-show", ViewShow);
