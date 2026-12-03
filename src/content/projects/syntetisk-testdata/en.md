---
title: Synthetic test data
customer: Norwegian Food Safety Authority
---

## Customer

The Norwegian Food Safety Authority is a governmental, nationwide regulatory body that contributes to ensuring consumers safe food and drinking water. They promote public health, plant health, fish health, and animal health, environmentally friendly production, and ethically responsible care of fish and animals. The Norwegian Food Safety Authority also has responsibilities related to cosmetics and medicines and supervises veterinary personnel.

The roles of the Norwegian Food Safety Authority are to develop proposals for, manage and guide about regulations, conduct risk-based supervision, communicate information and knowledge, and maintain preparedness. The Norwegian Food Safety Authority shall provide expert advice to the Ministry of Agriculture and Food, the Ministry of Fisheries and Coastal Affairs, and the Ministry of Health and Care Services.

## Project

The solution is a system for synthetic test data. The system provides the ability to replace production data with GDPR-friendly test data for use during testing and development. The system was created for the Norwegian Food Safety Authority and is compatible with the Norwegian Food Safety Authority's supervision system (MATS).

The methodology is based on populating an empty database with generated data that maintains constraints in the database as well as constraints in MATS. The system is not created using AI due to the complex database structure and limitations in MATS that are often context-based and cannot be observed in database constraints.

The system has been developed with capabilities to integrate AI/ML and/or third-party APIs such as a synthetic national registry, for the generation of synthetic data. The system is the first part of a larger project to replace all production data with anonymized test data at the Norwegian Food Safety Authority. Synthetic test data for the Waterworks domain has previously been generated. In this iteration, test data for the livestock registry was developed. As the project continues to evolve, more domains will be included in the system.

## Role: Backend developer

Amund has developed a system for generating synthetic test data for the livestock registry at the Norwegian Food Safety Authority. The livestock registry is one of the largest domains at the Norwegian Food Safety Authority and affects many of the central objects in their database. The role as a developer involved designing the tasks and solutions from a technical standpoint, as well as participating in all decisions/clarifications regarding how the solution should look. The work was carried out together with another developer, which opened up the possibility to be extremely agile and utilize longer sessions of pair programming.

The technology is based on the ORM library SQLAlchemy in Python 3.8 and utilizes a factory design in an IoC container where specifications for generation can easily be set by the user. The generated data is run through multiple validators that discard data not valid for persistence. The system is also designed with functionality to spin up a lightweight Oracle docker image that copies and installs necessary drivers, scripts, and flyway scripts. The docker image that was created was facilitated and prepared for deployment to Kubernetes through Jenkins. The system includes an adapter design for generating and converting test data for use by third-party providers who may be interested in generated test data. Source code and version control were managed through Git and Bitbucket.
